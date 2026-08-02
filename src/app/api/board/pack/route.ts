import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { generateBoardPackPdf } from "@/lib/pdf/board-pack";

/**
 * GET /api/board/pack
 * Generates and downloads a Board Pack PDF for the current company.
 */
export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const founder = await prisma.founder.findFirst({
      where: { userId: session.user.id },
      include: { company: true },
    });
    if (!founder) {
      return NextResponse.json({ error: "Founder not found" }, { status: 404 });
    }

    const companyId = founder.companyId;

    const [
      members,
      meetings,
      founders,
      equityAdjustments,
      recentDefaults,
      openTasks,
      openVotes,
    ] = await Promise.all([
      prisma.boardMember.findMany({
        where: { companyId },
        orderBy: { name: "asc" },
      }),
      prisma.boardMeeting.findMany({
        where: { companyId },
        orderBy: { scheduledAt: "desc" },
        take: 15,
      }),
      prisma.founder.findMany({
        where: { companyId },
        select: {
          name: true,
          role: true,
          currentEquity: true,
          contributionScore: true,
        },
        orderBy: { currentEquity: "desc" },
      }),
      prisma.equityAdjustment.findMany({
        where: { companyId },
        orderBy: { appliedAt: "desc" },
        take: 15,
        include: { founder: { select: { name: true } } },
      }),
      prisma.verifiedDefault.findMany({
        where: { founder: { companyId } },
        orderBy: { recordedAt: "desc" },
        take: 15,
        include: {
          founder: { select: { name: true } },
          task: { select: { title: true } },
        },
      }),
      prisma.task.findMany({
        where: {
          companyId,
          status: { in: ["ASSIGNED", "ACCEPTED", "IN_PROGRESS", "BLOCKED", "SUBMITTED", "IN_REVIEW", "CHANGES_REQUESTED", "OVERDUE", "DEFAULT_REVIEW"] },
        },
        orderBy: { dueDate: "asc" },
        take: 20,
        include: { assignedTo: { select: { name: true } } },
      }),
      prisma.voteProposal.findMany({
        where: { companyId, status: "OPEN" },
        include: { _count: { select: { ballots: true } } },
        orderBy: { createdAt: "desc" },
        take: 10,
      }),
    ]);

    const pdfBuffer = await generateBoardPackPdf({
      companyName: founder.company.name,
      generatedAt: new Date(),
      generatedBy: founder.name,
      members: members.map((m) => ({
        name: m.name,
        role: m.role,
        email: m.email,
        independent: m.independent,
      })),
      meetings: meetings.map((m) => ({
        title: m.title,
        scheduledAt: m.scheduledAt,
        location: m.location,
        agenda: m.agenda,
        status: m.status,
      })),
      founders,
      equityAdjustments: equityAdjustments.map((a) => ({
        founderName: a.founder.name,
        delta: a.delta,
        previousEquity: a.previousEquity,
        newEquity: a.newEquity,
        reason: a.reason,
        appliedAt: a.appliedAt,
      })),
      recentDefaults: recentDefaults.map((d) => ({
        founderName: d.founder.name,
        stage: d.stage,
        taskTitle: d.task?.title,
        recordedAt: d.recordedAt,
      })),
      openTasks: openTasks.map((t) => ({
        title: t.title,
        status: t.status,
        assignee: t.assignedTo?.name,
        dueDate: t.dueDate,
      })),
      openVotes: openVotes.map((v) => ({
        title: v.title,
        category: v.category,
        ballotCount: v._count.ballots,
      })),
    });

    // Audit
    await prisma.auditLog.create({
      data: {
        companyId,
        actorId: session.user.id,
        action: "BOARD_PACK_EXPORTED",
        targetType: "Company",
        targetId: companyId,
        metadata: { generatedAt: new Date().toISOString() },
      },
    });

    const filename = `board-pack-${founder.company.slug || "company"}-${new Date().toISOString().slice(0, 10)}.pdf`;

    return new NextResponse(new Uint8Array(pdfBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Content-Length": String(pdfBuffer.length),
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("Board pack error:", error);
    return NextResponse.json(
      { error: "Failed to generate board pack" },
      { status: 500 }
    );
  }
}
