import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { ONBOARDING_DOCUMENTS } from "@/lib/agreements";

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const body = await req.json().catch(() => null);
    const { fullName, confirmations, device, version, agreementType } = body || {};
    if (!fullName || fullName.trim().length < 3) return NextResponse.json({ error: "Full legal name is required" }, { status: 400 });
    if (!confirmations || Object.values(confirmations).some((value) => value !== true)) return NextResponse.json({ error: "All confirmations must be accepted" }, { status: 400 });

    const document = ONBOARDING_DOCUMENTS.find((item) => item.type === agreementType && item.version === version);
    if (!document) return NextResponse.json({ error: "Unknown or outdated agreement version" }, { status: 400 });
    if (!document.confirmations.every((item) => confirmations[item.id] === true)) return NextResponse.json({ error: "Every required confirmation must be accepted" }, { status: 400 });

    const founder = await prisma.founder.findFirst({ where: { userId: session.user.id } });
    if (!founder) return NextResponse.json({ error: "Founder workspace membership not found" }, { status: 404 });
    const existing = await prisma.founderAgreement.findUnique({ where: { founderId_agreementType_version: { founderId: founder.id, agreementType, version } } });
    if (existing) return NextResponse.json({ success: true, alreadySigned: true, agreementId: existing.id });

    const userAgent = req.headers.get("user-agent") || device || "unknown";
    const ipAddress = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
    const documentHash = `sha256:${crypto.createHash("sha256").update(document.content, "utf8").digest("hex")}`;
    const agreement = await prisma.$transaction(async (tx) => {
      const created = await tx.founderAgreement.create({ data: { founderId: founder.id, companyId: founder.companyId, version, documentHash, agreementType, fullName: fullName.trim(), signedAt: new Date(), ipAddress, device: userAgent, userAgent, confirmations, equityAtAcceptance: founder.currentEquity } });
      await tx.auditLog.create({ data: { companyId: founder.companyId, actorId: session.user.id!, action: "AGREEMENT_SIGNED", targetType: "FounderAgreement", targetId: created.id, metadata: { version, agreementType, documentHash, equityAtAcceptance: founder.currentEquity }, ipAddress, device: userAgent } });
      return created;
    });

    const signed = await prisma.founderAgreement.findMany({ where: { founderId: founder.id }, select: { agreementType: true, version: true } });
    const accepted = new Set(signed.map((item) => `${item.agreementType}:${item.version}`));
    const allRequiredSigned = ONBOARDING_DOCUMENTS.every((item) => accepted.has(`${item.type}:${item.version}`));
    return NextResponse.json({ success: true, message: allRequiredSigned ? "All required agreements are recorded. Complete your founder profile." : "Agreement recorded. Continue to the next document.", data: { agreementId: agreement.id, agreementType, version, documentHash, signedAt: agreement.signedAt, allRequiredSigned } });
  } catch (error) {
    console.error("Onboarding sign error:", error);
    return NextResponse.json({ error: "Failed to record agreement" }, { status: 500 });
  }
}
