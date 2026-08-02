import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

/**
 * POST /api/onboarding/sign
 * Records one agreement document.
 * Only sets hasCompletedOnboarding = true when isLastDocument is true.
 */
export async function POST(req: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const {
      fullName,
      confirmations,
      signedAt,
      device,
      documentHash,
      version = "1.0.0",
      agreementType = "FOUNDER_AGREEMENT",
      isLastDocument = false,
    } = body;

    if (!fullName || fullName.trim().length < 3) {
      return NextResponse.json(
        { error: "Full legal name is required" },
        { status: 400 }
      );
    }

    if (!confirmations || Object.values(confirmations).some((v) => v !== true)) {
      return NextResponse.json(
        { error: "All confirmations must be accepted" },
        { status: 400 }
      );
    }

    const ipAddress =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip") ||
      "unknown";
    const userAgent = req.headers.get("user-agent") || device || "unknown";
    const userId = session.user.id as string;

    // Ensure Founder + Company exist (should already exist from registration)
    let founder = await prisma.founder.findFirst({
      where: { userId },
    });

    if (!founder) {
      // Fallback: create them (covers edge cases)
      const company = await prisma.company.create({
        data: {
          name: `${fullName.trim().split(" ")[0]}'s Startup`,
          slug: `startup-${userId.slice(-8)}`,
        },
      });

      founder = await prisma.founder.create({
        data: {
          userId,
          companyId: company.id,
          name: fullName.trim(),
          email: session.user.email || "",
          role: "Co-Founder",
          currentEquity: 20.0,
          hasCompletedOnboarding: false,
        },
      });
    }

    // Prevent double-signing the same document version
    const existing = await prisma.founderAgreement.findFirst({
      where: {
        founderId: founder.id,
        version,
        agreementType,
      },
    });

    if (existing) {
      // Already signed this one – treat as success so the flow can continue
      return NextResponse.json({
        success: true,
        message: "Document already signed",
        alreadySigned: true,
      });
    }

    // Create the permanent agreement record
    const agreement = await prisma.founderAgreement.create({
      data: {
        founderId: founder.id,
        companyId: founder.companyId,
        version,
        documentHash,
        agreementType,
        fullName: fullName.trim(),
        signedAt: new Date(signedAt || Date.now()),
        ipAddress,
        device: userAgent,
        userAgent,
        confirmations,
      },
    });

    // Only mark onboarding complete on the final document
    if (isLastDocument) {
      await prisma.founder.update({
        where: { id: founder.id },
        data: {
          hasCompletedOnboarding: true,
          name: fullName.trim(),
        },
      });
    }

    // Audit every signature
    await prisma.auditLog.create({
      data: {
        companyId: founder.companyId,
        actorId: userId,
        action: "AGREEMENT_SIGNED",
        targetType: "FounderAgreement",
        targetId: agreement.id,
        metadata: {
          version,
          agreementType,
          documentHash,
          isLastDocument,
        },
        ipAddress,
        device: userAgent,
      },
    });

    return NextResponse.json({
      success: true,
      message: isLastDocument
        ? "All agreements recorded. Onboarding complete."
        : "Document recorded. Continue to next.",
      data: {
        agreementId: agreement.id,
        fullName: fullName.trim(),
        version,
        agreementType,
        documentHash,
        signedAt: agreement.signedAt,
        ipAddress,
        isLastDocument,
      },
    });
  } catch (error) {
    console.error("Onboarding sign error:", error);
    return NextResponse.json(
      { error: "Failed to record agreement" },
      { status: 500 }
    );
  }
}
