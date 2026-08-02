import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const actionSchema = z.object({
  action: z.enum(["ACCEPT", "REQUEST_CLARIFICATION", "PROPOSE_DEADLINE", "DECLARE_BLOCKER", "REJECT", "SUBMIT", "APPROVE", "REJECT_SUBMISSION", "ARCHIVE"]),
  reason: z.string().max(2000).optional(),
  evidence: z.string().max(4000).optional(),
  proposedDueDate: z.string().datetime().optional(),
});

async function context(id: string, userId: string) {
  const founder = await prisma.founder.findFirst({ where: { userId } });
  if (!founder) return null;
  const task = await prisma.task.findFirst({
    where: { id, companyId: founder.companyId },
    include: {
      assignedTo: { select: { id: true, name: true } },
      assignedBy: { select: { id: true, name: true } },
      activities: { orderBy: { createdAt: "desc" } },
      verifiedDefaults: { orderBy: { recordedAt: "desc" } },
    },
  });
  return task ? { founder, task } : null;
}

export async function GET(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params; const result = await context(id, session.user.id);
  if (!result) return NextResponse.json({ error: "Task not found" }, { status: 404 });
  return NextResponse.json({ task: result.task, currentFounderId: result.founder.id });
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params; const result = await context(id, session.user.id);
  if (!result) return NextResponse.json({ error: "Task not found" }, { status: 404 });
  const parsed = actionSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 });
  const { founder, task } = result; const data = parsed.data;
  const assigneeActions = ["ACCEPT", "REQUEST_CLARIFICATION", "PROPOSE_DEADLINE", "DECLARE_BLOCKER", "REJECT", "SUBMIT"];
  if (assigneeActions.includes(data.action) && task.assignedToId !== founder.id) return NextResponse.json({ error: "Only the assignee can take this action" }, { status: 403 });
  if (["APPROVE", "REJECT_SUBMISSION"].includes(data.action) && task.assignedById !== founder.id) return NextResponse.json({ error: "Only the assigning founder can review this work" }, { status: 403 });
  if (["REQUEST_CLARIFICATION", "DECLARE_BLOCKER", "REJECT", "REJECT_SUBMISSION"].includes(data.action) && !data.reason?.trim()) return NextResponse.json({ error: "A documented reason is required" }, { status: 400 });
  if (data.action === "SUBMIT" && !data.evidence?.trim()) return NextResponse.json({ error: "Completion evidence is required" }, { status: 400 });
  if (data.action === "PROPOSE_DEADLINE" && !data.proposedDueDate) return NextResponse.json({ error: "A proposed deadline is required" }, { status: 400 });

  const update: any = {};
  if (data.action === "ACCEPT") update.status = "IN_PROGRESS";
  if (data.action === "DECLARE_BLOCKER") update.status = "BLOCKED";
  if (data.action === "REJECT") update.status = "REJECTED";
  if (data.action === "SUBMIT") { update.status = "REVIEW"; update.reviewStatus = "PENDING"; update.deliverables = data.evidence; }
  if (data.action === "APPROVE") { update.status = "COMPLETED"; update.reviewStatus = "APPROVED"; update.completedAt = new Date(); }
  if (data.action === "REJECT_SUBMISSION") { update.status = "REJECTED"; update.reviewStatus = "REJECTED"; }
  if (data.action === "ARCHIVE") update.status = "ARCHIVED";

  await prisma.$transaction(async (tx) => {
    await tx.task.update({ where: { id: task.id }, data: update });
    await tx.taskActivity.create({ data: { taskId: task.id, actorId: founder.id, action: data.action, metadata: { reason: data.reason, evidence: data.evidence, proposedDueDate: data.proposedDueDate, previousStatus: task.status } } });
    await tx.auditLog.create({ data: { companyId: founder.companyId, actorId: session.user.id, action: `TASK_${data.action}`, targetType: "Task", targetId: task.id, metadata: { previousStatus: task.status, newStatus: update.status, reason: data.reason } } });
  });
  return NextResponse.json({ success: true });
}
