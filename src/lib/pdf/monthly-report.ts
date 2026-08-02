/**
 * Monthly company report PDF for FounderOS
 */

import PDFDocument from "pdfkit";

export type MonthlyReportData = {
  companyName: string;
  periodLabel: string; // e.g. "July 2026"
  periodStart: Date;
  periodEnd: Date;
  generatedAt: Date;
  founders: Array<{
    name: string;
    role: string;
    currentEquity: number;
    contributionScore: number;
    weeklyScore: number;
    monthlyScore: number;
    tasksCompleted: number;
    defaultsThisMonth: number;
  }>;
  equityAdjustments: Array<{
    founderName: string;
    delta: number;
    previousEquity: number;
    newEquity: number;
    reason: string;
    appliedAt: Date;
  }>;
  defaults: Array<{
    founderName: string;
    stage: string;
    taskTitle?: string;
    recordedAt: Date;
  }>;
  tasksCompleted: number;
  tasksCreated: number;
  tasksOverdue: number;
  weeklyMetRate: number; // 0-100
  openVotes: number;
  boardMeetings: number;
};

const TEAL = "#0F766E";
const TEXT = "#18181B";
const MUTED = "#71717A";
const BORDER = "#E4E4E7";

function fmt(d: Date) {
  return d.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}

export function generateMonthlyReportPdf(data: MonthlyReportData): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: "A4",
      margins: { top: 50, bottom: 50, left: 50, right: 50 },
      info: {
        Title: `Monthly Report — ${data.companyName} — ${data.periodLabel}`,
        Author: "FounderOS",
        Creator: "FounderOS",
      },
    });

    const chunks: Buffer[] = [];
    doc.on("data", (c) => chunks.push(c));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    const pageWidth = doc.page.width;
    const margin = 50;
    const cw = pageWidth - margin * 2;
    let y = 0;

    // Header band
    doc.rect(0, 0, pageWidth, 110).fill(TEAL);
    doc.fillColor("#FFFFFF").fontSize(20).font("Helvetica-Bold");
    doc.text("Monthly Report", margin, 36, { width: cw });
    doc.fontSize(12).font("Helvetica");
    doc.text(data.companyName, margin, 64, { width: cw });
    doc.fontSize(9).fillColor("#CCFBF1");
    doc.text(
      `${data.periodLabel}  ·  ${fmt(data.periodStart)} – ${fmt(data.periodEnd)}  ·  Generated ${fmt(data.generatedAt)}`,
      margin,
      86,
      { width: cw }
    );

    y = 130;

    const ensure = (n: number) => {
      if (y + n > doc.page.height - 55) {
        doc.addPage();
        y = 50;
      }
    };

    const section = (title: string) => {
      ensure(32);
      doc.fillColor(TEAL).fontSize(12).font("Helvetica-Bold");
      doc.text(title, margin, y);
      y += 16;
      doc.moveTo(margin, y).lineTo(margin + cw, y).strokeColor(BORDER).lineWidth(0.5).stroke();
      y += 10;
    };

    // KPI row
    section("Period Highlights");
    const kpis = [
      { label: "Tasks completed", value: String(data.tasksCompleted) },
      { label: "Tasks created", value: String(data.tasksCreated) },
      { label: "Still overdue", value: String(data.tasksOverdue) },
      { label: "Weekly req. met", value: `${Math.round(data.weeklyMetRate)}%` },
      { label: "Open votes", value: String(data.openVotes) },
      { label: "Board meetings", value: String(data.boardMeetings) },
    ];
    const colW = cw / 3;
    for (let i = 0; i < kpis.length; i++) {
      const col = i % 3;
      const row = Math.floor(i / 3);
      const x = margin + col * colW;
      const yy = y + row * 42;
      ensure(50);
      doc.fillColor(MUTED).fontSize(8).font("Helvetica");
      doc.text(kpis[i].label, x, yy, { width: colW - 10 });
      doc.fillColor(TEXT).fontSize(16).font("Helvetica-Bold");
      doc.text(kpis[i].value, x, yy + 14, { width: colW - 10 });
    }
    y += Math.ceil(kpis.length / 3) * 42 + 8;

    // Founder performance
    section("Founder Performance");
    if (data.founders.length === 0) {
      doc.fillColor(MUTED).fontSize(9).font("Helvetica");
      doc.text("No founders.", margin, y);
      y += 16;
    } else {
      ensure(18);
      doc.fillColor(MUTED).fontSize(7).font("Helvetica-Bold");
      doc.text("Founder", margin, y, { width: 120 });
      doc.text("Equity", margin + 120, y, { width: 50 });
      doc.text("Score", margin + 170, y, { width: 45 });
      doc.text("Weekly", margin + 215, y, { width: 45 });
      doc.text("Monthly", margin + 260, y, { width: 50 });
      doc.text("Done", margin + 310, y, { width: 45 });
      doc.text("Defaults", margin + 355, y, { width: 50 });
      y += 12;
      doc.moveTo(margin, y).lineTo(margin + cw, y).strokeColor(BORDER).stroke();
      y += 6;

      for (const f of data.founders) {
        ensure(16);
        doc.fillColor(TEXT).fontSize(8).font("Helvetica");
        doc.text(f.name, margin, y, { width: 120 });
        doc.font("Helvetica-Bold").text(`${f.currentEquity.toFixed(1)}%`, margin + 120, y, { width: 50 });
        doc.font("Helvetica").text(String(f.contributionScore), margin + 170, y, { width: 45 });
        doc.text(String(f.weeklyScore), margin + 215, y, { width: 45 });
        doc.text(String(f.monthlyScore), margin + 260, y, { width: 50 });
        doc.text(String(f.tasksCompleted), margin + 310, y, { width: 45 });
        doc.fillColor(f.defaultsThisMonth > 0 ? "#DC2626" : MUTED);
        doc.text(String(f.defaultsThisMonth), margin + 355, y, { width: 50 });
        y += 15;
      }
    }

    // Equity adjustments
    y += 6;
    section("Equity Adjustments This Period");
    if (data.equityAdjustments.length === 0) {
      doc.fillColor(MUTED).fontSize(9).font("Helvetica");
      doc.text("No equity adjustments this month.", margin, y);
      y += 16;
    } else {
      for (const a of data.equityAdjustments) {
        ensure(18);
        const sign = a.delta > 0 ? "+" : "";
        doc.fillColor(TEXT).fontSize(8).font("Helvetica");
        doc.text(
          `${fmt(a.appliedAt)} · ${a.founderName}: ${sign}${a.delta}% (${a.previousEquity}% → ${a.newEquity}%) — ${a.reason}`,
          margin,
          y,
          { width: cw }
        );
        y = doc.y + 4;
      }
    }

    // Defaults
    y += 6;
    section("Verified Defaults This Period");
    if (data.defaults.length === 0) {
      doc.fillColor(MUTED).fontSize(9).font("Helvetica");
      doc.text("No verified defaults this month.", margin, y);
      y += 16;
    } else {
      for (const d of data.defaults) {
        ensure(16);
        doc.fillColor(TEXT).fontSize(8).font("Helvetica");
        doc.text(
          `${fmt(d.recordedAt)} · ${d.founderName} · ${d.stage.replace(/_/g, " ")}${d.taskTitle ? ` — “${d.taskTitle}”` : ""}`,
          margin,
          y,
          { width: cw }
        );
        y = doc.y + 4;
      }
    }

    // Footer note
    y += 24;
    ensure(40);
    doc.fillColor(MUTED).fontSize(8).font("Helvetica");
    doc.text(
      "This report was generated automatically by FounderOS. Equity adjustments and verified defaults are permanent system records. Sign in to FounderOS for the live dashboard.",
      margin,
      y,
      { width: cw }
    );

    // Page footer
    const bottom = doc.page.height - 30;
    doc.fontSize(7).fillColor(MUTED).text(
      `FounderOS · ${data.companyName} · Monthly Report · Confidential`,
      50,
      bottom,
      { width: pageWidth - 100, align: "center" }
    );

    doc.end();
  });
}
