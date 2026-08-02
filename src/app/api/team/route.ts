import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

/**
 * GET /api/team
 * Returns founders in the current user's company.
 */
export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const founder = await prisma.founder.findFirst({
      where: { userId: session.user.id },
    });
    if (!founder) {
      return NextResponse.json({ founders: [] });
    }

    const founders = await prisma.founder.findMany({
      where: { companyId: founder.companyId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        photoUrl: true,
        currentEquity: true,
        contributionScore: true,
        status: true,
        hasCompletedOnboarding: true,
        assignedTasks: {
          select: {
            id: true,
            title: true,
            status: true,
            dueDate: true,
            reviewStatus: true,
            createdAt: true,
          },
        },
        weeklyContributions: {
          orderBy: { weekStart: "desc" },
          take: 1,
          select: {
            contentPublished: true,
            requirementMet: true,
            weekStart: true,
          },
        },
        _count: { select: { verifiedDefaults: true } },
      },
      orderBy: { name: "asc" },
    });

    const now = new Date();
    return NextResponse.json({
      founders: founders.map((member: any) => {
        const activeTasks = member.assignedTasks.filter(
          (task: any) => !["COMPLETED", "REJECTED", "ARCHIVED"].includes(task.status)
        );
        const completed = member.assignedTasks.filter(
          (task: any) => task.status === "COMPLETED" && (!task.reviewStatus || task.reviewStatus === "APPROVED")
        ).length;
        const overdue = activeTasks.filter(
          (task: any) => task.dueDate && task.dueDate < now
        ).length;
        const inProgress = member.assignedTasks.filter(
          (task: any) => ["IN_PROGRESS", "REVIEW", "BLOCKED"].includes(task.status)
        ).length;

        return {
          ...member,
          assigned: member.assignedTasks.length,
          inProgress,
          completed,
          overdue,
          defaulted: member._count.verifiedDefaults,
          weeklyContent: member.weeklyContributions[0]?.contentPublished || 0,
          contributionStatus:
            overdue > 0 || member._count.verifiedDefaults > 0 ? "AT_RISK" : "ON_TRACK",
        };
      }),
    });
  } catch (error) {
    console.error("GET /api/team error:", error);
    return NextResponse.json({ error: "Failed to load team" }, { status: 500 });
  }
}
