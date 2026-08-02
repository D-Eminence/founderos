import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { ONBOARDING_DOCUMENTS } from "@/lib/agreements";

const schema = z.object({ photoUrl: z.string().min(1), role: z.string().min(2), responsibilities: z.string().min(3), availability: z.string().min(2), notificationPreferences: z.object({ email: z.boolean(), inApp: z.boolean(), deadlineReminders: z.boolean(), weeklyReminders: z.boolean() }), transparencyConfirmed: z.literal(true), taskProcessConfirmed: z.literal(true), weeklyPolicyConfirmed: z.literal(true), defaultProcessConfirmed: z.literal(true) });

export async function POST(req: NextRequest) {
  const session = await auth(); if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = schema.safeParse(await req.json().catch(() => null)); if (!parsed.success) return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 });
  const founder = await prisma.founder.findFirst({ where: { userId: session.user.id }, include: { agreements: { select: { agreementType: true, version: true } } } }); if (!founder) return NextResponse.json({ error: "Founder profile not found" }, { status: 404 });
  const signed = new Set(founder.agreements.map((item) => `${item.agreementType}:${item.version}`)); if (!ONBOARDING_DOCUMENTS.every((item) => signed.has(`${item.type}:${item.version}`))) return NextResponse.json({ error: "All current agreements must be signed first" }, { status: 409 });
  await prisma.$transaction([prisma.founder.update({ where: { id: founder.id }, data: { photoUrl: parsed.data.photoUrl, role: parsed.data.role, responsibilities: parsed.data.responsibilities, availability: parsed.data.availability, notificationPreferences: parsed.data.notificationPreferences, hasCompletedOnboarding: true } }), prisma.auditLog.create({ data: { companyId: founder.companyId, actorId: session.user.id, action: "FOUNDER_ONBOARDING_COMPLETED", targetType: "Founder", targetId: founder.id, metadata: { role: parsed.data.role, responsibilities: parsed.data.responsibilities, availability: parsed.data.availability, confirmations: { transparency: true, taskProcess: true, weeklyPolicy: true, defaultProcess: true } } } })]);
  return NextResponse.json({ success: true });
}
