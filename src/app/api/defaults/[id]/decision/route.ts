import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { countDefaults, nextStage } from "@/lib/accountability";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth(); if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const reviewer = await prisma.founder.findFirst({ where: { userId: session.user.id } }); if (!reviewer) return NextResponse.json({ error: "Founder profile not found" }, { status: 404 });
  const parsed = z.object({ decision: z.enum(["APPROVED", "DISMISSED"]), notes: z.string().min(3).max(3000), agreementClause: z.string().min(3).optional() }).safeParse(await req.json().catch(() => null)); if (!parsed.success) return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 });
  const { id } = await params; const review = await prisma.verifiedDefault.findUnique({ where: { id }, include: { task: true, founder: true } });
  if (!review || review.task.companyId !== reviewer.companyId) return NextResponse.json({ error: "Default review not found" }, { status: 404 });
  if ((review.task.reviewerId || review.task.assignedById) !== reviewer.id) return NextResponse.json({ error: "Only the task reviewer can decide this default" }, { status: 403 });
  if (review.decision !== "PENDING") return NextResponse.json({ error: "This review has already been decided" }, { status: 409 });
  const approved = parsed.data.decision === "APPROVED"; const stage = approved ? nextStage(await countDefaults(review.founderId)) : "NONE";
  await prisma.$transaction(async (tx) => {
    await tx.verifiedDefault.update({ where: { id }, data: { decision: parsed.data.decision, notes: parsed.data.notes, agreementClause: parsed.data.agreementClause, stage, decidedById: reviewer.id, decidedAt: new Date() } });
    await tx.task.update({ where: { id: review.taskId }, data: { status: approved ? "DEFAULTED" : (review.task.dueDate && review.task.dueDate < new Date() ? "OVERDUE" : "IN_PROGRESS") } });
    if (approved && stage === "EQUITY_ADJUSTMENT_TRIGGER") { const previous = review.founder.currentEquity; const next = Math.max(0, previous - 0.1); await tx.equityAdjustment.create({ data: { founderId: review.founderId, companyId: reviewer.companyId, previousEquity: previous, newEquity: next, delta: -0.1, reason: parsed.data.notes, evidence: review.evidence, agreementClause: parsed.data.agreementClause || "Default and Equity Adjustment Policy", verifiedDefaultId: review.id, approvedById: "PENDING_GOVERNANCE_APPROVAL", status: "PROPOSED" } }); }
    await tx.auditLog.create({ data: { companyId: reviewer.companyId, actorId: session.user.id!, action: `DEFAULT_${parsed.data.decision}`, targetType: "VerifiedDefault", targetId: id, metadata: { taskId: review.taskId, stage, notes: parsed.data.notes } } });
  });
  return NextResponse.json({ success: true, stage });
}
