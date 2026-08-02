import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { runOverdueDetection } from "@/lib/accountability";

/**
 * POST /api/accountability/detect
 * Manually (or via cron) run overdue → verified default detection
 * for the current company.
 */
export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const founder = await prisma.founder.findFirst({
      where: { userId: session.user.id },
    });
    if (!founder) {
      return NextResponse.json({ error: "Founder not found" }, { status: 404 });
    }

    const result = await runOverdueDetection(founder.companyId);

    return NextResponse.json({
      success: true,
      message: `Scanned ${result.scanned} overdue tasks, recorded ${result.recorded} verified defaults.`,
      ...result,
    });
  } catch (error) {
    console.error("Detection error:", error);
    return NextResponse.json({ error: "Detection failed" }, { status: 500 });
  }
}

/**
 * GET /api/accountability/detect
 * Summary of defaults + weekly contribution status for the company.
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
      return NextResponse.json({ error: "Founder not found" }, { status: 404 });
    }

    const founders = await prisma.founder.findMany({
      where: { companyId: founder.companyId },
      select: {
        id: true,
        name: true,
        currentEquity: true,
        contributionScore: true,
        status: true,
        verifiedDefaults: {
          orderBy: { recordedAt: "desc" },
          take: 5,
          include: { task: { select: { id: true, title: true } } },
        },
        _count: { select: { verifiedDefaults: true } },
      },
    });

    // Current week contribution
    const now = new Date();
    const day = now.getDay();
    const monday = new Date(now);
    monday.setDate(now.getDate() - ((day + 6) % 7));
    monday.setHours(0, 0, 0, 0);

    const weekly = await prisma.weeklyContribution.findMany({
      where: {
        companyId: founder.companyId,
        weekStart: monday,
      },
    });

    return NextResponse.json({
      founders: founders.map((f: any) => ({
        ...f,
        defaultCount: f._count.verifiedDefaults,
        latestDefaults: f.verifiedDefaults,
      })),
      weekly,
      weekStart: monday,
    });
  } catch (error) {
    console.error("Accountability summary error:", error);
    return NextResponse.json({ error: "Failed to load summary" }, { status: 500 });
  }
}
