import { NextRequest, NextResponse } from "next/server";
import { sendMonthlyReportsForAllCompanies } from "@/lib/monthly-report";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 120;

/**
 * GET /api/cron/monthly-report
 *
 * Automated monthly PDF email reports for every company.
 * Protect with CRON_SECRET.
 *
 * Suggested schedule (1st of each month at 08:00 UTC):
 *   0 8 1 * *  curl -H "Authorization: Bearer $CRON_SECRET" https://app/api/cron/monthly-report
 *
 * Reports cover the previous calendar month.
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
    const results = await sendMonthlyReportsForAllCompanies();
    return NextResponse.json({
      ok: true,
      ranAt: new Date().toISOString(),
      companies: results.length,
      results,
    });
  } catch (error: any) {
    console.error("Monthly report cron error:", error);
    return NextResponse.json(
      { error: error?.message || "Cron failed" },
      { status: 500 }
    );
  }
}
