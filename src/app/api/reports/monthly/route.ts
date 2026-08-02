import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import {
  buildMonthlyReportForCompany,
  getPreviousMonthRange,
  sendMonthlyReportForCompany,
} from "@/lib/monthly-report";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /api/reports/monthly
 * Download the previous month's report PDF for the current company.
 *
 * Query:
 *   ?send=1  — also email to founders + board members
 */
export async function GET(req: NextRequest) {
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

    const send = req.nextUrl.searchParams.get("send") === "1";
    const range = getPreviousMonthRange();

    if (send) {
      const result = await sendMonthlyReportForCompany(founder.companyId, range);
      return NextResponse.json({
        success: true,
        message: result.skipped
          ? result.reason
          : `Report emailed to ${result.emailed} recipient(s)`,
        ...result,
      });
    }

    const built = await buildMonthlyReportForCompany(founder.companyId, range);

    await prisma.auditLog.create({
      data: {
        companyId: founder.companyId,
        actorId: session.user.id,
        action: "MONTHLY_REPORT_DOWNLOADED",
        targetType: "Company",
        targetId: founder.companyId,
        metadata: { periodLabel: built.periodLabel },
      },
    });

    return new NextResponse(new Uint8Array(built.pdfBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${built.filename}"`,
        "Content-Length": String(built.pdfBuffer.length),
        "Cache-Control": "no-store",
      },
    });
  } catch (error: any) {
    console.error("Monthly report error:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to generate report" },
      { status: 500 }
    );
  }
}
