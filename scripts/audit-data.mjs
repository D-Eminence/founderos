import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const models = [
  "user", "company", "founder", "founderAgreement", "task", "taskActivity",
  "taskComment", "taskAttachment", "verifiedDefault", "equityAdjustment",
  "weeklyContribution", "taskExtensionRequest", "notification", "auditLog",
  "founderInvitation", "taskSubmission", "contentSubmission",
];

try {
  const counts = {};
  for (const model of models) counts[model] = await prisma[model].count();

  const companies = await prisma.company.findMany({
    include: {
      founders: { select: { id: true, userId: true, currentEquity: true } },
      tasks: { select: { id: true, assignedById: true, assignedToId: true } },
      agreements: { select: { id: true, founderId: true } },
    },
  });

  const issues = [];
  for (const company of companies) {
    const founderIds = new Set(company.founders.map((founder) => founder.id));
    const equityTotal = company.founders.reduce((sum, founder) => sum + founder.currentEquity, 0);
    if (equityTotal < 0 || equityTotal > 100.0001) {
      issues.push({ type: "INVALID_EQUITY_TOTAL", companyId: company.id, equityTotal });
    }
    for (const task of company.tasks) {
      if (!founderIds.has(task.assignedById) || !founderIds.has(task.assignedToId)) {
        issues.push({ type: "CROSS_WORKSPACE_TASK", companyId: company.id, taskId: task.id });
      }
    }
    for (const agreement of company.agreements) {
      if (!founderIds.has(agreement.founderId)) {
        issues.push({ type: "CROSS_WORKSPACE_AGREEMENT", companyId: company.id, agreementId: agreement.id });
      }
    }
  }

  const duplicateFounderEmails = await prisma.founder.groupBy({
    by: ["companyId", "email"],
    _count: { _all: true },
    having: { email: { _count: { gt: 1 } } },
  });
  for (const duplicate of duplicateFounderEmails) {
    issues.push({ type: "DUPLICATE_FOUNDER_EMAIL", ...duplicate });
  }

  const duplicateMemberships = await prisma.founder.groupBy({ by: ["userId"], _count: { _all: true }, having: { userId: { _count: { gt: 1 } } } });
  for (const duplicate of duplicateMemberships) issues.push({ type: "MULTIPLE_WORKSPACE_MEMBERSHIPS", ...duplicate });

  const negativeEquity = await prisma.founder.findMany({ where: { currentEquity: { lt: 0 } }, select: { id: true, companyId: true, currentEquity: true } });
  for (const founder of negativeEquity) issues.push({ type: "NEGATIVE_EQUITY", ...founder });

  console.log(JSON.stringify({ generatedAt: new Date().toISOString(), counts, issues }, null, 2));
  if (issues.length) process.exitCode = 2;
} finally {
  await prisma.$disconnect();
}
