import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { issueEmailOtp } from "@/lib/otp";
import { hashInvitationToken } from "@/lib/invitations";

const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[0-9]/, "Password must contain at least one number"),
  companyName: z.string().min(2, "Company name is required").optional(),
  companyStage: z.string().min(2, "Company stage is required").optional(),
  industry: z.string().min(2, "Industry is required").optional(),
  role: z.string().min(2, "Founder role is required").optional(),
  primaryResponsibility: z.string().min(3, "Primary responsibility is required").optional(),
  founderStatus: z.enum(["AVAILABLE", "BUSY", "ON_LEAVE"]),
  initialEquity: z.coerce.number().positive().max(100).optional(),
  totalFounders: z.coerce.number().int().min(1).max(50).optional(),
  country: z.string().min(2, "Country is required"),
  timeZone: z.string().min(2, "Time zone is required"),
  invitationToken: z.string().optional(),
});

/**
 * POST /api/auth/register
 * Creates User + Company + Founder in one transaction.
 * hasCompletedOnboarding starts as false → user is forced into onboarding.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0].message },
        { status: 400 }
      );
    }

    const { name, email: rawEmail, password, companyName, companyStage, industry, role, primaryResponsibility, founderStatus, initialEquity, totalFounders, country, timeZone, invitationToken } = parsed.data;
    const email = rawEmail.toLowerCase().trim();
    const invitation = invitationToken ? await prisma.founderInvitation.findUnique({ where: { tokenHash: hashInvitationToken(invitationToken) } }) : null;
    if (invitationToken && (!invitation || invitation.email !== email || invitation.acceptedAt || invitation.revokedAt || invitation.expiresAt < new Date())) {
      return NextResponse.json({ error: "This invitation is invalid, expired, or belongs to another email" }, { status: 410 });
    }
    if (!invitation && (!companyName || !companyStage || !industry || !role || !primaryResponsibility || !initialEquity || !totalFounders)) {
      return NextResponse.json({ error: "Complete all company and founder setup fields" }, { status: 400 });
    }

    // Check if email already exists
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      if (!existing.emailVerified) {
        return NextResponse.json(
          { error: "Verify your existing account", requiresVerification: true },
          { status: 409 }
        );
      }
      return NextResponse.json(
        { error: "An account with this email already exists" },
        { status: 409 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    // Create User + Company + Founder atomically
    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          name,
          email,
          password: hashedPassword,
        },
      });

      if (invitation) {
        const founder = await tx.founder.create({ data: { userId: user.id, companyId: invitation.companyId, name, email, role: invitation.proposedRole, primaryResponsibility: invitation.primaryResponsibility, status: founderStatus, currentEquity: invitation.proposedEquity, country, timeZone } });
        await tx.founderInvitation.update({ where: { id: invitation.id }, data: { acceptedAt: new Date() } });
        await tx.auditLog.create({ data: { companyId: invitation.companyId, actorId: user.id, action: "INVITED_USER_REGISTERED", targetType: "FounderInvitation", targetId: invitation.id, metadata: { founderId: founder.id } } });
        return { user, company: null, founder };
      }

      const company = await tx.company.create({
        data: {
          name: companyName!,
          slug: `startup-${user.id.slice(-8)}-${Date.now().toString(36)}`,
          stage: companyStage!,
          industry: industry!,
          country,
          timeZone,
          totalFounders: totalFounders!,
        },
      });

      const founder = await tx.founder.create({
        data: {
          userId: user.id,
          companyId: company.id,
          name,
          email,
          role: role!,
          primaryResponsibility: primaryResponsibility!,
          status: founderStatus,
          currentEquity: initialEquity!,
          country,
          timeZone,
          hasCompletedOnboarding: false, // forces onboarding
        },
      });

      // Audit
      await tx.auditLog.create({
        data: {
          companyId: company.id,
          actorId: user.id,
          action: "USER_REGISTERED",
          targetType: "User",
          targetId: user.id,
          metadata: { companyId: company.id, founderId: founder.id },
        },
      });

      return { user, company, founder };
    });

    try {
      await issueEmailOtp(email);
    } catch (error) {
      console.error("Registration OTP error:", error);
      return NextResponse.json(
        { error: "Account created, but the verification email could not be sent", requiresVerification: true },
        { status: 502 }
      );
    }

    return NextResponse.json({
      success: true,
      requiresVerification: true,
      message: "Account created. Check your email for the verification code.",
      userId: result.user.id,
    });
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json(
      { error: "Failed to create account" },
      { status: 500 }
    );
  }
}
