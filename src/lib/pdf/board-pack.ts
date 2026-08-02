/**
 * Board Pack PDF generator for FounderOS
 * Uses PDFKit for a clean, professional multi-section pack.
 */

import PDFDocument from "pdfkit";
// @ts-ignore — pdfkit default export

export type BoardPackData = {
  companyName: string;
  generatedAt: Date;
  generatedBy: string;
  members: Array<{
    name: string;
    role: string;
    email?: string | null;
    independent: boolean;
  }>;
  meetings: Array<{
    title: string;
    scheduledAt: Date;
    location?: string | null;
    agenda?: string | null;
    status: string;
  }>;
  founders: Array<{
    name: string;
    role: string;
    currentEquity: number;
    contributionScore: number;
  }>;
  equityAdjustments: Array<{
    founderName: string;
    delta: number;
    previousEquity: number;
    newEquity: number;
    reason: string;
    appliedAt: Date;
  }>;
  recentDefaults: Array<{
    founderName: string;
    stage: string;
    taskTitle?: string;
    recordedAt: Date;
  }>;
  openTasks: Array<{
    title: string;
    status: string;
    assignee?: string;
    dueDate?: Date | null;
  }>;
  openVotes: Array<{
    title: string;
    category: string;
    ballotCount: number;
  }>;
};

const TEAL = "#176ED3";
const TEXT = "#18181B";
const MUTED = "#71717A";
const BORDER = "#E4E4E7";
const LIGHT = "#F4F4F5";

function formatDate(d: Date) {
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function formatDateTime(d: Date) {
  return d.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function generateBoardPackPdf(data: BoardPackData): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: "A4",
      margins: { top: 50, bottom: 50, left: 50, right: 50 },
      info: {
        Title: `Board Pack — ${data.companyName}`,
        Author: "FounderOS",
        Subject: "Board Pack",
        Creator: "FounderOS",
      },
    });

    const chunks: Buffer[] = [];
    doc.on("data", (c) => chunks.push(c));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    const pageWidth = doc.page.width;
    const margin = 50;
    const contentWidth = pageWidth - margin * 2;

    // ── Cover header ──────────────────────────────────────────
    doc.rect(0, 0, pageWidth, 120).fill(TEAL);
    doc.fillColor("#FFFFFF").fontSize(22).font("Helvetica-Bold");
    doc.text("Board Pack", margin, 40, { width: contentWidth });
    doc.fontSize(12).font("Helvetica");
    doc.text(data.companyName, margin, 70, { width: contentWidth });
    doc.fontSize(9).fillColor("#E8F1FC");
    doc.text(
      `Generated ${formatDateTime(data.generatedAt)} · Prepared by ${data.generatedBy}`,
      margin,
      92,
      { width: contentWidth }
    );

    let y = 145;

    const ensureSpace = (needed: number) => {
      if (y + needed > doc.page.height - 60) {
        doc.addPage();
        y = 50;
        drawFooter(doc, data.companyName);
      }
    };

    const sectionTitle = (title: string) => {
      ensureSpace(36);
      doc.fillColor(TEAL).fontSize(13).font("Helvetica-Bold");
      doc.text(title, margin, y);
      y += 18;
      doc
        .moveTo(margin, y)
        .lineTo(margin + contentWidth, y)
        .strokeColor(BORDER)
        .lineWidth(0.5)
        .stroke();
      y += 12;
    };

    const body = (text: string, opts?: { muted?: boolean; bold?: boolean }) => {
      ensureSpace(16);
      doc
        .fillColor(opts?.muted ? MUTED : TEXT)
        .fontSize(9)
        .font(opts?.bold ? "Helvetica-Bold" : "Helvetica");
      doc.text(text, margin, y, { width: contentWidth, lineGap: 2 });
      y = doc.y + 6;
    };

    // ── 1. Board Composition ──────────────────────────────────
    sectionTitle("1. Board Composition");
    if (data.members.length === 0) {
      body("No board members recorded.", { muted: true });
    } else {
      // Table header
      ensureSpace(20);
      doc.fillColor(MUTED).fontSize(8).font("Helvetica-Bold");
      doc.text("Name", margin, y, { width: 140 });
      doc.text("Role", margin + 140, y, { width: 90 });
      doc.text("Independent", margin + 230, y, { width: 70 });
      doc.text("Email", margin + 300, y, { width: 160 });
      y += 14;
      doc
        .moveTo(margin, y)
        .lineTo(margin + contentWidth, y)
        .strokeColor(BORDER)
        .stroke();
      y += 6;

      for (const m of data.members) {
        ensureSpace(16);
        doc.fillColor(TEXT).fontSize(9).font("Helvetica");
        doc.text(m.name, margin, y, { width: 140 });
        doc.text(m.role, margin + 140, y, { width: 90 });
        doc.text(m.independent ? "Yes" : "No", margin + 230, y, { width: 70 });
        doc.fillColor(MUTED).text(m.email || "—", margin + 300, y, { width: 160 });
        y += 16;
      }
    }

    // ── 2. Meetings ───────────────────────────────────────────
    y += 8;
    sectionTitle("2. Board Meetings");
    if (data.meetings.length === 0) {
      body("No meetings scheduled.", { muted: true });
    } else {
      for (const mtg of data.meetings.slice(0, 10)) {
        ensureSpace(40);
        doc.fillColor(TEXT).fontSize(10).font("Helvetica-Bold");
        doc.text(mtg.title, margin, y, { width: contentWidth - 80 });
        doc
          .fillColor(MUTED)
          .fontSize(8)
          .font("Helvetica")
          .text(mtg.status, margin + contentWidth - 70, y, {
            width: 70,
            align: "right",
          });
        y += 14;
        doc.fillColor(MUTED).fontSize(8);
        doc.text(
          `${formatDateTime(new Date(mtg.scheduledAt))}${mtg.location ? " · " + mtg.location : ""}`,
          margin,
          y,
          { width: contentWidth }
        );
        y += 12;
        if (mtg.agenda) {
          doc.fillColor(TEXT).fontSize(8).font("Helvetica");
          doc.text(mtg.agenda, margin, y, {
            width: contentWidth,
            lineGap: 1,
          });
          y = doc.y + 8;
        } else {
          y += 4;
        }
      }
    }

    // ── 3. Cap Table / Equity ─────────────────────────────────
    y += 8;
    sectionTitle("3. Equity Snapshot");
    if (data.founders.length === 0) {
      body("No founder equity data.", { muted: true });
    } else {
      ensureSpace(20);
      doc.fillColor(MUTED).fontSize(8).font("Helvetica-Bold");
      doc.text("Founder", margin, y, { width: 160 });
      doc.text("Role", margin + 160, y, { width: 100 });
      doc.text("Equity %", margin + 260, y, { width: 70 });
      doc.text("Contribution", margin + 340, y, { width: 80 });
      y += 14;
      doc
        .moveTo(margin, y)
        .lineTo(margin + contentWidth, y)
        .strokeColor(BORDER)
        .stroke();
      y += 6;

      let total = 0;
      for (const f of data.founders) {
        ensureSpace(16);
        total += f.currentEquity;
        doc.fillColor(TEXT).fontSize(9).font("Helvetica");
        doc.text(f.name, margin, y, { width: 160 });
        doc.text(f.role, margin + 160, y, { width: 100 });
        doc.font("Helvetica-Bold").text(`${f.currentEquity.toFixed(1)}%`, margin + 260, y, {
          width: 70,
        });
        doc
          .font("Helvetica")
          .fillColor(MUTED)
          .text(String(f.contributionScore), margin + 340, y, { width: 80 });
        y += 16;
      }
      y += 4;
      body(`Total allocated: ${total.toFixed(1)}%`, { bold: true });
    }

    // Recent equity adjustments
    if (data.equityAdjustments.length > 0) {
      y += 6;
      body("Recent equity adjustments", { bold: true });
      for (const a of data.equityAdjustments.slice(0, 8)) {
        ensureSpace(18);
        const sign = a.delta > 0 ? "+" : "";
        doc.fillColor(TEXT).fontSize(8).font("Helvetica");
        doc.text(
          `${formatDate(new Date(a.appliedAt))} · ${a.founderName}: ${sign}${a.delta}% (${a.previousEquity}% → ${a.newEquity}%) — ${a.reason}`,
          margin,
          y,
          { width: contentWidth }
        );
        y = doc.y + 4;
      }
    }

    // ── 4. Accountability ─────────────────────────────────────
    y += 8;
    sectionTitle("4. Accountability & Defaults");
    if (data.recentDefaults.length === 0) {
      body("No verified defaults on record.", { muted: true });
    } else {
      for (const d of data.recentDefaults.slice(0, 10)) {
        ensureSpace(16);
        doc.fillColor(TEXT).fontSize(8).font("Helvetica");
        doc.text(
          `${formatDate(new Date(d.recordedAt))} · ${d.founderName} · ${d.stage.replace(/_/g, " ")}${d.taskTitle ? ` — “${d.taskTitle}”` : ""}`,
          margin,
          y,
          { width: contentWidth }
        );
        y = doc.y + 4;
      }
    }

    // ── 5. Open work ──────────────────────────────────────────
    y += 8;
    sectionTitle("5. Open Tasks");
    if (data.openTasks.length === 0) {
      body("No open tasks.", { muted: true });
    } else {
      ensureSpace(18);
      doc.fillColor(MUTED).fontSize(8).font("Helvetica-Bold");
      doc.text("Task", margin, y, { width: 220 });
      doc.text("Status", margin + 220, y, { width: 80 });
      doc.text("Assignee", margin + 300, y, { width: 90 });
      doc.text("Due", margin + 390, y, { width: 70 });
      y += 12;
      for (const t of data.openTasks.slice(0, 15)) {
        ensureSpace(14);
        doc.fillColor(TEXT).fontSize(8).font("Helvetica");
        doc.text(t.title, margin, y, { width: 220, ellipsis: true });
        doc.text(t.status.replace(/_/g, " "), margin + 220, y, { width: 80 });
        doc.fillColor(MUTED).text(t.assignee || "—", margin + 300, y, { width: 90 });
        doc.text(
          t.dueDate ? formatDate(new Date(t.dueDate)) : "—",
          margin + 390,
          y,
          { width: 70 }
        );
        y += 14;
      }
    }

    // ── 6. Open votes ─────────────────────────────────────────
    if (data.openVotes.length > 0) {
      y += 8;
      sectionTitle("6. Open Votes");
      for (const v of data.openVotes) {
        ensureSpace(14);
        doc.fillColor(TEXT).fontSize(9).font("Helvetica");
        doc.text(
          `${v.title} (${v.category.replace(/_/g, " ")}) — ${v.ballotCount} ballot(s)`,
          margin,
          y,
          { width: contentWidth }
        );
        y += 14;
      }
    }

    // ── Closing ───────────────────────────────────────────────
    y += 20;
    ensureSpace(40);
    doc.fillColor(MUTED).fontSize(8).font("Helvetica");
    doc.text(
      "This board pack was generated automatically by FounderOS. Equity adjustments and verified defaults are permanent system records. For the live dashboard, sign in to FounderOS.",
      margin,
      y,
      { width: contentWidth }
    );

    drawFooter(doc, data.companyName);
    doc.end();
  });
}

function drawFooter(doc: PDFKit.PDFDocument, companyName: string) {
  const bottom = doc.page.height - 30;
  doc
    .fontSize(7)
    .fillColor(MUTED)
    .font("Helvetica")
    .text(
      `FounderOS · ${companyName} · Confidential`,
      50,
      bottom,
      { width: doc.page.width - 100, align: "center" }
    );
}
