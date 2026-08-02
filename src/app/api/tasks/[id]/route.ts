import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const actionSchema = z.object({
  action: z.enum([
    "ACCEPT", "START", "REQUEST_CLARIFICATION", "PROPOSE_DEADLINE",
    "DECLARE_BLOCKER", "RESUME", "SUBMIT", "START_REVIEW", "APPROVE",
    "REJECT_SUBMISSION", "APPROVE_EXTENSION", "REJECT_EXTENSION", "ARCHIVE",
  ]),
  reason: z.string().max(2000).optional(),
  evidence: z.string().url().max(4000).optional(),
  evidenceType: z.string().max(80).optional(),
  proposedDueDate: z.string().datetime().optional(),
  extensionRequestId: z.string().optional(),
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
      submissions: { orderBy: { submittedAt: "desc" } },
      extensionRequests: { orderBy: { createdAt: "desc" } },
      verifiedDefaults: { orderBy: { recordedAt: "desc" } },
    },
  });
  return task ? { founder, task } : null;
}

export async function GET(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const result = await context(id, session.user.id);
  if (!result) return NextResponse.json({ error: "Task not found" }, { status: 404 });
  return NextResponse.json({ task: result.task, currentFounderId: result.founder.id });
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const result = await context(id, session.user.id);
  if (!result) return NextResponse.json({ error: "Task not found" }, { status: 404 });
  const parsed = actionSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 });

  const { founder, task } = result;
  const data = parsed.data;
  const isAssignee = task.assignedToId === founder.id;
  const isReviewer = (task.reviewerId || task.assignedById) === founder.id;
  const allowed: Record<string, string[]> = {
    ACCEPT: ["ASSIGNED"], START: ["ACCEPTED", "CHANGES_REQUESTED"],
    REQUEST_CLARIFICATION: ["ASSIGNED", "ACCEPTED", "IN_PROGRESS"],
    PROPOSE_DEADLINE: ["ASSIGNED", "ACCEPTED", "IN_PROGRESS", "BLOCKED", "OVERDUE"],
    DECLARE_BLOCKER: ["ACCEPTED", "IN_PROGRESS"], RESUME: ["BLOCKED"],
    SUBMIT: ["IN_PROGRESS", "CHANGES_REQUESTED", "OVERDUE"],
    START_REVIEW: ["SUBMITTED"], APPROVE: ["SUBMITTED", "IN_REVIEW"],
    REJECT_SUBMISSION: ["SUBMITTED", "IN_REVIEW"], ARCHIVE: ["COMPLETED"],
  };
  if (allowed[data.action] && !allowed[data.action].includes(task.status)) {
    return NextResponse.json({ error: `${data.action.replaceAll("_", " ")} is not allowed while this task is ${task.status.replaceAll("_", " ")}.` }, { status: 409 });
  }
  if (["ACCEPT", "START", "REQUEST_CLARIFICATION", "PROPOSE_DEADLINE", "DECLARE_BLOCKER", "RESUME", "SUBMIT"].includes(data.action) && !isAssignee) {
    return NextResponse.json({ error: "Only the assignee can take this action" }, { status: 403 });
  }
  if (["START_REVIEW", "APPROVE", "REJECT_SUBMISSION", "APPROVE_EXTENSION", "REJECT_EXTENSION", "ARCHIVE"].includes(data.action) && !isReviewer) {
    return NextResponse.json({ error: "Only the reviewer can take this action" }, { status: 403 });
  }
  if (["REQUEST_CLARIFICATION", "DECLARE_BLOCKER", "REJECT_SUBMISSION", "REJECT_EXTENSION"].includes(data.action) && !data.reason?.trim()) {
    return NextResponse.json({ error: "A documented reason is required" }, { status: 400 });
  }
  if (data.action === "SUBMIT" && !data.evidence) return NextResponse.json({ error: "A valid evidence link is required" }, { status: 400 });
  if (data.action === "PROPOSE_DEADLINE" && (!data.proposedDueDate || !data.reason?.trim())) return NextResponse.json({ error: "A proposed deadline and reason are required" }, { status: 400 });
  const pendingExtension = ["APPROVE_EXTENSION", "REJECT_EXTENSION"].includes(data.action)
    ? task.extensionRequests.find((item) => item.id === data.extensionRequestId && item.status === "PENDING")
    : undefined;
  if (["APPROVE_EXTENSION", "REJECT_EXTENSION"].includes(data.action) && !pendingExtension) return NextResponse.json({ error: "Pending extension request not found" }, { status: 404 });

  await prisma.$transaction(async (tx) => {
    const update: Record<string, unknown> = {};
    if (data.action === "ACCEPT") Object.assign(update, { status: "ACCEPTED", acceptedAt: new Date() });
    if (data.action === "START" || data.action === "RESUME") update.status = "IN_PROGRESS";
    if (data.action === "DECLARE_BLOCKER") update.status = "BLOCKED";
    if (data.action === "SUBMIT") {
      Object.assign(update, { status: "SUBMITTED", reviewStatus: "PENDING", submittedAt: new Date() });
      await tx.taskSubmission.create({ data: { taskId: task.id, submittedById: founder.id, reviewerId: task.reviewerId || task.assignedById, evidenceType: data.evidenceType || "LINK", evidenceUrl: data.evidence!, comment: data.reason } });
    }
    if (data.action === "START_REVIEW") update.status = "IN_REVIEW";
    if (data.action === "APPROVE") Object.assign(update, { status: "COMPLETED", reviewStatus: "APPROVED", reviewedAt: new Date(), completedAt: new Date() });
    if (data.action === "REJECT_SUBMISSION") Object.assign(update, { status: "CHANGES_REQUESTED", reviewStatus: "REJECTED", reviewedAt: new Date() });
    if (["APPROVE", "REJECT_SUBMISSION"].includes(data.action)) {
      const submission = task.submissions.find((item) => item.reviewStatus === "PENDING");
      if (!submission) throw new Error("No pending submission exists for review");
      await tx.taskSubmission.update({
        where: { id: submission.id },
        data: {
          reviewStatus: data.action === "APPROVE" ? "APPROVED" : "REJECTED",
          reviewComment: data.reason,
          reviewedAt: new Date(),
        },
      });
    }
    if (data.action === "ARCHIVE") Object.assign(update, { status: "ARCHIVED", archivedAt: new Date() });

    if (data.action === "PROPOSE_DEADLINE") {
      await tx.taskExtensionRequest.create({ data: { taskId: task.id, requestedById: founder.id, reason: data.reason!, evidence: data.evidence, currentDueDate: task.dueDate, newDueDate: new Date(data.proposedDueDate!) } });
    }
    if (["APPROVE_EXTENSION", "REJECT_EXTENSION"].includes(data.action)) {
      const approved = data.action === "APPROVE_EXTENSION";
      await tx.taskExtensionRequest.update({ where: { id: pendingExtension!.id }, data: { status: approved ? "APPROVED" : "REJECTED", decidedById: founder.id, decisionNote: data.reason, decidedAt: new Date() } });
      if (approved) update.dueDate = pendingExtension!.newDueDate;
    }
    if (Object.keys(update).length) await tx.task.update({ where: { id: task.id }, data: update });

    const newStatus = typeof update.status === "string" ? update.status : task.status;
    const notifyAssignee = ["START_REVIEW", "APPROVE", "REJECT_SUBMISSION", "APPROVE_EXTENSION", "REJECT_EXTENSION"].includes(data.action);
    const recipientId = notifyAssignee ? task.assignedToId : (task.reviewerId || task.assignedById);
    if (recipientId !== founder.id) {
      await tx.notification.create({
        data: {
          companyId: founder.companyId,
          recipientId,
          type: `TASK_${data.action}`,
          title: `${task.title}: ${data.action.replaceAll("_", " ").toLowerCase()}`,
          body: data.reason,
          link: `/dashboard/tasks/${task.id}`,
          metadata: { taskId: task.id, previousStatus: task.status, newStatus },
        },
      });
    }
    await tx.taskActivity.create({ data: { taskId: task.id, actorId: founder.id, action: data.action, metadata: { reason: data.reason, evidence: data.evidence, proposedDueDate: data.proposedDueDate, previousStatus: task.status, newStatus } } });
    await tx.auditLog.create({ data: { companyId: founder.companyId, actorId: session.user.id!, action: `TASK_${data.action}`, targetType: "Task", targetId: task.id, metadata: { previousStatus: task.status, newStatus, reason: data.reason } } });
  });

  return NextResponse.json({ success: true });
}
