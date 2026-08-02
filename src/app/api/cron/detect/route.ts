import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { runOverdueDetection } from "@/lib/accountability";
import { recomputeCompanyScores } from "@/lib/contribution-score";

/**
 * GET /api/cron/detect
 * Scheduled job endpoint.
 *
 * Protect with CRON_SECRET:
 *   Authorization: Bearer <CRON_SECRET>
 *   or ?secret=<CRON_SECRET>
 *
 * Example (Vercel cron / external scheduler):
 *   0 * * * *  curl -H "Authorization: Bearer $CRON_SECRET" https://app/api/cron/detect
 */
export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  const authHeader = req.headers.get("authorization");
  const querySecret = req.nextUrl.searchParams.get("secret");

  if (secret) {
    const provided =
      authHeader?.replace(/^Bearer\s+/i, "") || querySecret || "";
    if (provided !== secret) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  try {
    const companies = await prisma.company.findMany({ select: { id: true, name: true } });
    const summary = [];

    for (const company of companies) {
      const detection = await runOverdueDetection(company.id);
      const scores = await recomputeCompanyScores(company.id);
      summary.push({
        companyId: company.id,
        companyName: company.name,
        scanned: detection.scanned,
        defaultsRecorded: detection.recorded,
        scoresUpdated: scores.length,
      });
    }

    return NextResponse.json({
      ok: true,
      ranAt: new Date().toISOString(),
      companies: summary,
    });
  } catch (error) {
    console.error("Cron detect error:", error);
    return NextResponse.json({ error: "Cron failed" }, { status: 500 });
  }
}
