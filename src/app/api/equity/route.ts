import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

/**
 * GET /api/equity
 * Current equity + full adjustment history for the company.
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
        role: true,
        currentEquity: true,
        contributionScore: true,
        photoUrl: true,
      },
      orderBy: { currentEquity: "desc" },
    });

    const adjustments = await prisma.equityAdjustment.findMany({
      where: { companyId: founder.companyId },
      orderBy: { appliedAt: "desc" },
      include: {
        founder: { select: { id: true, name: true } },
      },
    });

    const total = founders.reduce((s, f) => s + f.currentEquity, 0);

    return NextResponse.json({
      founders,
      adjustments,
      totalEquityAllocated: total,
      currentFounderId: founder.id,
    });
  } catch (error) {
    console.error("Equity API error:", error);
    return NextResponse.json({ error: "Failed to load equity" }, { status: 500 });
  }
}
