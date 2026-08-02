/**
 * FounderOS Accountability & Default Detection Engine
 *
 * Progressive stages:
 * 1. FRIENDLY_REMINDER
 * 2. WARNING
 * 3. PERFORMANCE_REVIEW
 * 4. EQUITY_ADJUSTMENT_TRIGGER  (0.1% equity adjustment)
 */

import { prisma } from "@/lib/prisma";

export const DEFAULT_STAGES = [
  "NONE",
  "FRIENDLY_REMINDER",
  "WARNING",
  "PERFORMANCE_REVIEW",
  "EQUITY_ADJUSTMENT_TRIGGER",
] as const;

export type DefaultStage = (typeof DEFAULT_STAGES)[number];

const STAGE_MESSAGES: Record<string, { title: string; body: string }> = {
  FRIENDLY_REMINDER: {
    title: "Friendly reminder",
    body: "A task assigned to you is overdue. Please complete it or request an extension.",
  },
  WARNING: {
    title: "Formal warning",
    body: "This is your second verified default. Continued defaults will lead to a performance review.",
  },
  PERFORMANCE_REVIEW: {
    title: "Performance review triggered",
    body: "You have reached three verified defaults. A performance review has been opened.",
  },
  EQUITY_ADJUSTMENT_TRIGGER: {
    title: "Equity adjustment triggered",
    body: "A fourth verified default has been recorded. A 0.1% equity adjustment will be applied according to the Founder Agreement.",
  },
};

/**
 * Count existing verified defaults for a founder (lifetime).
 */
export async function countDefaults(founderId: string): Promise<number> {
  return prisma.verifiedDefault.count({
    where: { founderId },
  });
}

/**
 * Determine the next stage based on how many defaults the founder already has.
 */
export function nextStage(existingCount: number): DefaultStage {
  if (existingCount <= 0) return "FRIENDLY_REMINDER";
  if (existingCount === 1) return "WARNING";
  if (existingCount === 2) return "PERFORMANCE_REVIEW";
  return "EQUITY_ADJUSTMENT_TRIGGER";
}

/**
 * Record a verified default for an overdue task.
 * - Creates VerifiedDefault
 * - Creates Notification
 * - If stage === EQUITY_ADJUSTMENT_TRIGGER → creates EquityAdjustment (−0.1%)
 * - Writes AuditLog
 */
export async function recordVerifiedDefault(params: {
  taskId: string;
  founderId: string; // the assignee who defaulted
  companyId: string;
  actorId?: string; // system or reviewer
  notes?: string;
}) {
  const { taskId, founderId, companyId, actorId, notes } = params;

  // Don't double-record for the same task
  const existingForTask = await prisma.verifiedDefault.findFirst({
    where: { taskId, founderId },
  });
  if (existingForTask) {
    return { skipped: true, reason: "Already recorded for this task" };
  }

  const count = await countDefaults(founderId);
  const stage = nextStage(count);

  const result = await prisma.$transaction(async (tx) => {
    const vd = await tx.verifiedDefault.create({
      data: {
        founderId,
        taskId,
        stage: stage as any,
        notes: notes || `Automatic detection – task overdue with no approved extension`,
        recordedAt: new Date(),
      },
    });

    // Notification to the founder
    const msg = STAGE_MESSAGES[stage] || STAGE_MESSAGES.FRIENDLY_REMINDER;
    await tx.notification.create({
      data: {
        companyId,
        recipientId: founderId,
        type: `DEFAULT_${stage}`,
        title: msg.title,
        body: msg.body,
        link: `/dashboard/tasks/${taskId}`,
        metadata: { taskId, stage, verifiedDefaultId: vd.id },
      },
    });

    let equityAdjustment = null;

    // 4th default → equity adjustment
    if (stage === "EQUITY_ADJUSTMENT_TRIGGER") {
      const founder = await tx.founder.findUnique({ where: { id: founderId } });
      if (founder) {
        const previous = founder.currentEquity;
        const delta = -0.1;
        const next = Math.max(0, previous + delta);

        equityAdjustment = await tx.equityAdjustment.create({
          data: {
            founderId,
            companyId,
            previousEquity: previous,
            newEquity: next,
            delta,
            reason: "Verified default (4th) – automatic adjustment per Founder Agreement",
            agreementClause: "Section 6 – Equity Adjustment",
            verifiedDefaultId: vd.id,
            approvedById: actorId || "SYSTEM",
            appliedAt: new Date(),
          },
        });

        await tx.founder.update({
          where: { id: founderId },
          data: { currentEquity: next },
        });

        await tx.notification.create({
          data: {
            companyId,
            recipientId: founderId,
            type: "EQUITY_ADJUSTMENT",
            title: "Equity adjusted −0.1%",
            body: `Your equity changed from ${previous}% to ${next}% due to a verified default.`,
            link: `/dashboard/equity`,
            metadata: { equityAdjustmentId: equityAdjustment.id, previous, next, delta },
          },
        });
      }
    }

    await tx.auditLog.create({
      data: {
        companyId,
        actorId: actorId || "SYSTEM",
        action: "VERIFIED_DEFAULT_RECORDED",
        targetType: "VerifiedDefault",
        targetId: vd.id,
        metadata: { stage, taskId, founderId, equityAdjustmentId: equityAdjustment?.id },
      },
    });

    return { verifiedDefault: vd, stage, equityAdjustment };
  });

  return result;
}

/**
 * Scan for overdue tasks that have no approved extension and record defaults.
 * Call this from a cron / scheduled job or a manual "Run detection" endpoint.
 */
export async function runOverdueDetection(companyId?: string) {
  const now = new Date();

  const where: any = {
    dueDate: { lt: now },
    status: { in: ["TODO", "IN_PROGRESS", "BLOCKED", "REVIEW"] },
  };
  if (companyId) where.companyId = companyId;

  const overdueTasks = await prisma.task.findMany({
    where,
    include: {
      extensionRequests: {
        where: { status: "APPROVED" },
        orderBy: { decidedAt: "desc" },
        take: 1,
      },
      verifiedDefaults: true,
    },
  });

  const results = [];

  for (const task of overdueTasks) {
    // Skip if already has a verified default
    if (task.verifiedDefaults.length > 0) continue;

    // Skip if there is an approved extension whose newDueDate is still in the future
    const approvedExt = task.extensionRequests[0];
    if (approvedExt && approvedExt.newDueDate > now) continue;

    const result = await recordVerifiedDefault({
      taskId: task.id,
      founderId: task.assignedToId,
      companyId: task.companyId,
      notes: `Overdue since ${task.dueDate?.toISOString()}`,
    });

    results.push({ taskId: task.id, ...result });
  }

  return {
    scanned: overdueTasks.length,
    recorded: results.filter((r) => !("skipped" in r && r.skipped)).length,
    results,
  };
}

/**
 * Calculate / upsert weekly contribution for a founder.
 */
export async function upsertWeeklyContribution(founderId: string, companyId: string, weekStart: Date) {
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 6);
  weekEnd.setHours(23, 59, 59, 999);

  const tasksCompleted = await prisma.task.count({
    where: {
      assignedToId: founderId,
      status: "COMPLETED",
      completedAt: { gte: weekStart, lte: weekEnd },
    },
  });

  // Simple rule: if they had any assigned tasks this week, they must complete them.
  // If zero assigned tasks, they need content (tracked separately later).
  const assignedThisWeek = await prisma.task.count({
    where: {
      assignedToId: founderId,
      assignedAt: { lte: weekEnd },
      OR: [
        { completedAt: null },
        { completedAt: { gte: weekStart } },
      ],
    },
  });

  const requirementMet =
    assignedThisWeek === 0 ? true : tasksCompleted >= 1; // simplified for v1

  return prisma.weeklyContribution.upsert({
    where: {
      founderId_weekStart: { founderId, weekStart },
    },
    create: {
      founderId,
      companyId,
      weekStart,
      weekEnd,
      tasksCompleted,
      requirementMet,
    },
    update: {
      tasksCompleted,
      requirementMet,
    },
  });
}
