import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { upsertWeeklyContribution } from "@/lib/accountability";

function monday(date = new Date()) { const day = date.getUTCDay(); const result = new Date(date); result.setUTCDate(date.getUTCDate() - ((day + 6) % 7)); result.setUTCHours(0, 0, 0, 0); return result; }
async function founderFor(userId: string) { return prisma.founder.findFirst({ where: { userId } }); }
const createSchema = z.object({ contentType: z.string().min(2), title: z.string().min(3).max(200), evidenceUrl: z.string().url(), notes: z.string().max(2000).optional() });

export async function GET() {
  const session = await auth(); if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const founder = await founderFor(session.user.id); if (!founder) return NextResponse.json({ error: "Founder profile not found" }, { status: 404 });
  const submissions = await prisma.contentSubmission.findMany({ where: { companyId: founder.companyId }, include: { founder: { select: { name: true } } }, orderBy: { submittedAt: "desc" } });
  return NextResponse.json({ submissions, currentFounderId: founder.id });
}

export async function POST(req: NextRequest) {
  const session = await auth(); if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const founder = await founderFor(session.user.id); if (!founder) return NextResponse.json({ error: "Founder profile not found" }, { status: 404 });
  const parsed = createSchema.safeParse(await req.json().catch(() => null)); if (!parsed.success) return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 });
  const submission = await prisma.$transaction(async (tx) => { const created = await tx.contentSubmission.create({ data: { ...parsed.data, companyId: founder.companyId, founderId: founder.id, weekStart: monday() } }); await tx.auditLog.create({ data: { companyId: founder.companyId, actorId: session.user.id!, action: "WEEKLY_CONTENT_SUBMITTED", targetType: "ContentSubmission", targetId: created.id, metadata: { contentType: created.contentType, evidenceUrl: created.evidenceUrl } } }); return created; });
  return NextResponse.json({ submission }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const session = await auth(); if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const reviewer = await founderFor(session.user.id); if (!reviewer) return NextResponse.json({ error: "Founder profile not found" }, { status: 404 });
  const parsed = z.object({ id: z.string(), decision: z.enum(["APPROVED", "REJECTED", "PUBLISHED"]), comment: z.string().max(2000).optional() }).safeParse(await req.json().catch(() => null)); if (!parsed.success) return NextResponse.json({ error: "Invalid review" }, { status: 400 });
  const submission = await prisma.contentSubmission.findFirst({ where: { id: parsed.data.id, companyId: reviewer.companyId } }); if (!submission) return NextResponse.json({ error: "Submission not found" }, { status: 404 }); if (submission.founderId === reviewer.id) return NextResponse.json({ error: "Another founder must review this contribution" }, { status: 403 }); if (!["AWAITING_REVIEW", "APPROVED"].includes(submission.status)) return NextResponse.json({ error: "This submission has already been decided" }, { status: 409 });
  await prisma.$transaction([
    prisma.contentSubmission.update({ where: { id: submission.id }, data: { status: parsed.data.decision, reviewerId: reviewer.id, reviewComment: parsed.data.comment, reviewedAt: new Date(), publishedAt: parsed.data.decision === "PUBLISHED" ? new Date() : undefined } }),
    prisma.notification.create({ data: { companyId: reviewer.companyId, recipientId: submission.founderId, type: `WEEKLY_CONTENT_${parsed.data.decision}`, title: `Weekly contribution ${parsed.data.decision.toLowerCase()}`, body: parsed.data.comment, link: "/dashboard/content", metadata: { submissionId: submission.id } } }),
    prisma.auditLog.create({ data: { companyId: reviewer.companyId, actorId: session.user.id!, action: `WEEKLY_CONTENT_${parsed.data.decision}`, targetType: "ContentSubmission", targetId: submission.id, metadata: { comment: parsed.data.comment } } }),
  ]);
  await upsertWeeklyContribution(submission.founderId, reviewer.companyId, submission.weekStart);
  return NextResponse.json({ success: true });
}
