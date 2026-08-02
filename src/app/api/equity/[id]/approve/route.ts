import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth(); if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const approver = await prisma.founder.findFirst({ where: { userId: session.user.id } }); if (!approver) return NextResponse.json({ error: "Founder profile not found" }, { status: 404 });
  const parsed = z.object({ confirmation: z.literal(true), note: z.string().min(3).max(2000) }).safeParse(await req.json().catch(() => null)); if (!parsed.success) return NextResponse.json({ error: "Explicit approval and a governance note are required" }, { status: 400 });
  const { id } = await params; const adjustment = await prisma.equityAdjustment.findFirst({ where: { id, companyId: approver.companyId }, include: { founder: true } });
  if (!adjustment) return NextResponse.json({ error: "Adjustment not found" }, { status: 404 }); if (adjustment.status !== "PROPOSED") return NextResponse.json({ error: "Adjustment has already been decided" }, { status: 409 }); if (adjustment.founderId === approver.id) return NextResponse.json({ error: "A founder cannot approve their own equity adjustment" }, { status: 403 }); if (Math.abs(adjustment.founder.currentEquity - adjustment.previousEquity) > 0.0001) return NextResponse.json({ error: "Equity changed after this proposal; create a new reviewed proposal" }, { status: 409 });
  await prisma.$transaction([prisma.founder.update({ where: { id: adjustment.founderId }, data: { currentEquity: adjustment.newEquity } }), prisma.equityAdjustment.update({ where: { id }, data: { status: "APPROVED", approvedById: approver.id, effectiveAt: new Date(), appliedAt: new Date() } }), prisma.auditLog.create({ data: { companyId: approver.companyId, actorId: session.user.id!, action: "EQUITY_ADJUSTMENT_APPROVED", targetType: "EquityAdjustment", targetId: id, metadata: { note: parsed.data.note, previousEquity: adjustment.previousEquity, newEquity: adjustment.newEquity } } })]);
  return NextResponse.json({ success: true });
}
