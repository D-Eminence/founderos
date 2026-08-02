import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { issueEmailOtp } from "@/lib/otp";

const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[0-9]/, "Password must contain at least one number"),
  companyName: z.string().min(2, "Company name is required").optional(),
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

    const { name, email, password, companyName } = parsed.data;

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

      const company = await tx.company.create({
        data: {
          name: companyName || `${name.split(" ")[0]}'s Startup`,
          slug: `startup-${user.id.slice(-8)}-${Date.now().toString(36)}`,
        },
      });

      const founder = await tx.founder.create({
        data: {
          userId: user.id,
          companyId: company.id,
          name,
          email,
          role: "Co-Founder",
          currentEquity: 20.0,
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
