/**
 * FounderOS Contribution Score Engine
 *
 * Factors (weighted):
 * - Task completion rate & on-time rate
 * - Weekly contribution requirement met
 * - Defaults (penalty)
 * - Content / leadership signals (extensible)
 */

import { prisma } from "@/lib/prisma";

export interface ScoreBreakdown {
  overall: number;
  weekly: number;
  monthly: number;
  taskCompletion: number;
  onTimeRate: number;
  weeklyRequirement: number;
  defaultPenalty: number;
  level: "EXCELLENT" | "GOOD" | "NEEDS_ATTENTION" | "POOR" | "CRITICAL";
}

function levelFromScore(score: number): ScoreBreakdown["level"] {
  if (score >= 90) return "EXCELLENT";
  if (score >= 75) return "GOOD";
  if (score >= 60) return "NEEDS_ATTENTION";
  if (score >= 40) return "POOR";
  return "CRITICAL";
}

/**
 * Recompute and persist contribution scores for a founder.
 */
export async function recomputeContributionScore(founderId: string): Promise<ScoreBreakdown> {
  const now = new Date();
  const weekAgo = new Date(now);
  weekAgo.setDate(weekAgo.getDate() - 7);
  const monthAgo = new Date(now);
  monthAgo.setDate(monthAgo.getDate() - 30);

  const [allTasks, completedTasks, onTimeCompleted, defaults, weekly] = await Promise.all([
    prisma.task.count({ where: { assignedToId: founderId } }),
    prisma.task.count({
      where: { assignedToId: founderId, status: "COMPLETED" },
    }),
    prisma.task.count({
      where: {
        assignedToId: founderId,
        status: "COMPLETED",
        OR: [
          { dueDate: null },
          { completedAt: { lte: prisma.task.fields?.dueDate as any } }, // fallback handled below
        ],
      },
    }),
    prisma.verifiedDefault.count({ where: { founderId } }),
    prisma.weeklyContribution.findMany({
      where: { founderId },
      orderBy: { weekStart: "desc" },
      take: 8,
    }),
  ]);

  // More accurate on-time calculation
  const completedWithDue = await prisma.task.findMany({
    where: {
      assignedToId: founderId,
      status: "COMPLETED",
      dueDate: { not: null },
      completedAt: { not: null },
    },
    select: { dueDate: true, completedAt: true },
  });

  const onTime =
    completedWithDue.length === 0
      ? 100
      : (completedWithDue.filter(
          (t) => t.completedAt && t.dueDate && t.completedAt <= t.dueDate
        ).length /
          completedWithDue.length) *
        100;

  const taskCompletion = allTasks === 0 ? 100 : (completedTasks / allTasks) * 100;

  const weeksMet = weekly.filter((w) => w.requirementMet).length;
  const weeklyRequirement =
    weekly.length === 0 ? 100 : (weeksMet / weekly.length) * 100;

  // Each default knocks 8 points (capped)
  const defaultPenalty = Math.min(40, defaults * 8);

  const overall = Math.max(
    0,
    Math.min(
      100,
      taskCompletion * 0.35 + onTime * 0.25 + weeklyRequirement * 0.25 + (100 - defaultPenalty) * 0.15
    )
  );

  // Weekly / monthly approximations
  const recentCompleted = await prisma.task.count({
    where: {
      assignedToId: founderId,
      status: "COMPLETED",
      completedAt: { gte: weekAgo },
    },
  });
  const recentAssigned = await prisma.task.count({
    where: {
      assignedToId: founderId,
      assignedAt: { gte: weekAgo },
    },
  });
  const weeklyScore =
    recentAssigned === 0 ? 100 : Math.min(100, (recentCompleted / Math.max(1, recentAssigned)) * 100);

  const monthCompleted = await prisma.task.count({
    where: {
      assignedToId: founderId,
      status: "COMPLETED",
      completedAt: { gte: monthAgo },
    },
  });
  const monthAssigned = await prisma.task.count({
    where: {
      assignedToId: founderId,
      assignedAt: { gte: monthAgo },
    },
  });
  const monthlyScore =
    monthAssigned === 0 ? 100 : Math.min(100, (monthCompleted / Math.max(1, monthAssigned)) * 100);

  const breakdown: ScoreBreakdown = {
    overall: Math.round(overall * 10) / 10,
    weekly: Math.round(weeklyScore * 10) / 10,
    monthly: Math.round(monthlyScore * 10) / 10,
    taskCompletion: Math.round(taskCompletion * 10) / 10,
    onTimeRate: Math.round(onTime * 10) / 10,
    weeklyRequirement: Math.round(weeklyRequirement * 10) / 10,
    defaultPenalty,
    level: levelFromScore(overall),
  };

  await prisma.founder.update({
    where: { id: founderId },
    data: {
      contributionScore: breakdown.overall,
      weeklyScore: breakdown.weekly,
      monthlyScore: breakdown.monthly,
    },
  });

  return breakdown;
}

/**
 * Recompute for every founder in a company.
 */
export async function recomputeCompanyScores(companyId: string) {
  const founders = await prisma.founder.findMany({
    where: { companyId },
    select: { id: true },
  });
  const results = [];
  for (const f of founders) {
    results.push({ founderId: f.id, ...(await recomputeContributionScore(f.id)) });
  }
  return results;
}
