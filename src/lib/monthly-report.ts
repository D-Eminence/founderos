/**
 * Build monthly report data + generate PDF + email recipients.
 */

import { prisma } from "@/lib/prisma";
import { generateMonthlyReportPdf } from "@/lib/pdf/monthly-report";
import { sendMonthlyReportEmail } from "@/lib/email";

export function getPreviousMonthRange(ref = new Date()) {
  // Previous calendar month
  const start = new Date(ref.getFullYear(), ref.getMonth() - 1, 1, 0, 0, 0, 0);
  const end = new Date(ref.getFullYear(), ref.getMonth(), 0, 23, 59, 59, 999);
  const periodLabel = start.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
  return { start, end, periodLabel };
}

export async function buildMonthlyReportForCompany(
  companyId: string,
  range?: { start: Date; end: Date; periodLabel: string }
) {
  const { start, end, periodLabel } = range || getPreviousMonthRange();

  const company = await prisma.company.findUnique({ where: { id: companyId } });
  if (!company) throw new Error("Company not found");

  const founders = await prisma.founder.findMany({
    where: { companyId },
    select: {
      id: true,
      name: true,
      role: true,
      currentEquity: true,
      contributionScore: true,
      weeklyScore: true,
      monthlyScore: true,
      email: true,
    },
  });

  const founderIds = founders.map((f) => f.id);

  const [
    tasksCompletedByFounder,
    defaultsByFounder,
    equityAdjustments,
    defaults,
    tasksCompleted,
    tasksCreated,
    tasksOverdue,
    weeklyRows,
    openVotes,
    boardMeetings,
  ] = await Promise.all([
    prisma.task.groupBy({
      by: ["assignedToId"],
      where: {
        companyId,
        status: "COMPLETED",
        completedAt: { gte: start, lte: end },
      },
      _count: { id: true },
    }),
    prisma.verifiedDefault.groupBy({
      by: ["founderId"],
      where: {
        founderId: { in: founderIds },
        recordedAt: { gte: start, lte: end },
      },
      _count: { id: true },
    }),
    prisma.equityAdjustment.findMany({
      where: { companyId, appliedAt: { gte: start, lte: end } },
      orderBy: { appliedAt: "desc" },
      include: { founder: { select: { name: true } } },
    }),
    prisma.verifiedDefault.findMany({
      where: {
        founderId: { in: founderIds },
        recordedAt: { gte: start, lte: end },
      },
      orderBy: { recordedAt: "desc" },
      include: {
        founder: { select: { name: true } },
        task: { select: { title: true } },
      },
    }),
    prisma.task.count({
      where: {
        companyId,
        status: "COMPLETED",
        completedAt: { gte: start, lte: end },
      },
    }),
    prisma.task.count({
      where: { companyId, createdAt: { gte: start, lte: end } },
    }),
    prisma.task.count({
      where: {
        companyId,
        dueDate: { lt: end },
        status: { in: ["ASSIGNED", "ACCEPTED", "IN_PROGRESS", "BLOCKED", "SUBMITTED", "IN_REVIEW", "CHANGES_REQUESTED", "OVERDUE", "DEFAULT_REVIEW"] },
      },
    }),
    prisma.weeklyContribution.findMany({
      where: {
        companyId,
        weekStart: { gte: start, lte: end },
      },
    }),
    prisma.voteProposal.count({
      where: { companyId, status: "OPEN" },
    }),
    prisma.boardMeeting.count({
      where: {
        companyId,
        scheduledAt: { gte: start, lte: end },
      },
    }),
  ]);

  const completedMap = Object.fromEntries(
    tasksCompletedByFounder.map((r) => [r.assignedToId, r._count.id])
  );
  const defaultsMap = Object.fromEntries(
    defaultsByFounder.map((r) => [r.founderId, r._count.id])
  );

  const weeklyMetRate =
    weeklyRows.length === 0
      ? 100
      : (weeklyRows.filter((w) => w.requirementMet).length / weeklyRows.length) *
        100;

  const reportData = {
    companyName: company.name,
    periodLabel,
    periodStart: start,
    periodEnd: end,
    generatedAt: new Date(),
    founders: founders.map((f) => ({
      name: f.name,
      role: f.role,
      currentEquity: f.currentEquity,
      contributionScore: f.contributionScore,
      weeklyScore: f.weeklyScore,
      monthlyScore: f.monthlyScore,
      tasksCompleted: completedMap[f.id] || 0,
      defaultsThisMonth: defaultsMap[f.id] || 0,
    })),
    equityAdjustments: equityAdjustments.map((a) => ({
      founderName: a.founder.name,
      delta: a.delta,
      previousEquity: a.previousEquity,
      newEquity: a.newEquity,
      reason: a.reason,
      appliedAt: a.appliedAt,
    })),
    defaults: defaults.map((d) => ({
      founderName: d.founder.name,
      stage: d.stage,
      taskTitle: d.task?.title,
      recordedAt: d.recordedAt,
    })),
    tasksCompleted,
    tasksCreated,
    tasksOverdue,
    weeklyMetRate,
    openVotes,
    boardMeetings,
  };

  const pdfBuffer = await generateMonthlyReportPdf(reportData);

  // Recipients: all founders with email + board members with email
  const boardMembers = await prisma.boardMember.findMany({
    where: { companyId, email: { not: null } },
    select: { email: true },
  });

  const emails = Array.from(
    new Set(
      [
        ...founders.map((f) => f.email).filter(Boolean),
        ...boardMembers.map((b) => b.email).filter(Boolean),
      ].filter((e): e is string => !!e)
    )
  );

  const filename = `monthly-report-${company.slug || "company"}-${start.toISOString().slice(0, 7)}.pdf`;

  return {
    company,
    periodLabel,
    pdfBuffer,
    filename,
    emails,
    reportData,
  };
}

/**
 * Generate + email monthly report for one company.
 */
export async function sendMonthlyReportForCompany(
  companyId: string,
  range?: { start: Date; end: Date; periodLabel: string }
) {
  const built = await buildMonthlyReportForCompany(companyId, range);

  if (built.emails.length === 0) {
    return {
      companyId,
      companyName: built.company.name,
      periodLabel: built.periodLabel,
      emailed: 0,
      skipped: true,
      reason: "No recipient emails",
    };
  }

  const result = await sendMonthlyReportEmail({
    to: built.emails,
    companyName: built.company.name,
    periodLabel: built.periodLabel,
    pdfBuffer: built.pdfBuffer,
    filename: built.filename,
  });

  await prisma.auditLog.create({
    data: {
      companyId,
      actorId: "SYSTEM",
      action: "MONTHLY_REPORT_SENT",
      targetType: "Company",
      targetId: companyId,
      metadata: {
        periodLabel: built.periodLabel,
        recipients: built.emails,
        emailOk: result.ok,
        emailId: result.id,
      },
    },
  });

  return {
    companyId,
    companyName: built.company.name,
    periodLabel: built.periodLabel,
    emailed: built.emails.length,
    recipients: built.emails,
    emailOk: result.ok,
    emailId: result.id,
  };
}

/**
 * Run for all companies (cron entrypoint).
 */
export async function sendMonthlyReportsForAllCompanies() {
  const companies = await prisma.company.findMany({ select: { id: true } });
  const results = [];
  for (const c of companies) {
    try {
      results.push(await sendMonthlyReportForCompany(c.id));
    } catch (e: any) {
      results.push({
        companyId: c.id,
        error: e?.message || "Failed",
      });
    }
  }
  return results;
}
