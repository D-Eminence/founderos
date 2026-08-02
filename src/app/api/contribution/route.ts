import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import {
  recomputeContributionScore,
  recomputeCompanyScores,
} from "@/lib/contribution-score";

/**
 * GET /api/contribution
 * Scores + weekly history for the company.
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
        contributionScore: true,
        weeklyScore: true,
        monthlyScore: true,
        currentEquity: true,
      },
      orderBy: { contributionScore: "desc" },
    });

    const weekly = await prisma.weeklyContribution.findMany({
      where: { companyId: founder.companyId },
      orderBy: { weekStart: "desc" },
      take: 20,
    });

    // Live breakdown for current user
    const myBreakdown = await recomputeContributionScore(founder.id);

    return NextResponse.json({
      founders,
      weekly,
      myBreakdown,
      currentFounderId: founder.id,
    });
  } catch (error) {
    console.error("Contribution GET error:", error);
    return NextResponse.json({ error: "Failed to load contribution" }, { status: 500 });
  }
}

/**
 * POST /api/contribution
 * Force recompute all scores in the company.
 */
export async function POST() {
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

    const results = await recomputeCompanyScores(founder.companyId);
    return NextResponse.json({ success: true, results });
  } catch (error) {
    return NextResponse.json({ error: "Recompute failed" }, { status: 500 });
  }
}
