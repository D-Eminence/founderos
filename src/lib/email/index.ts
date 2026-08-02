/**
 * Email delivery abstraction for FounderOS.
 *
 * Env:
 *   EMAIL_PROVIDER=sendhiiv | resend | console
 *   SENDHIIV_API_KEY=...
 *   RESEND_API_KEY=...
 *   EMAIL_FROM="FounderOS <noreply@yourdomain.com>" (optional for SendHiiv;
 *   omit it to use SendHiiv's shared verified sender)
 */

import { getAppUrl } from "@/lib/app-url";

export type EmailAttachment = {
  filename: string;
  content: Buffer | string; // Buffer or base64 string
  contentType?: string;
};

type SendParams = {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  attachments?: EmailAttachment[];
};

export async function sendEmail(
  params: SendParams
): Promise<{ ok: boolean; id?: string; error?: string }> {
  const provider = process.env.EMAIL_PROVIDER || "console";
  const configuredFrom = process.env.EMAIL_FROM?.trim();
  const from =
    configuredFrom ||
    (provider === "sendhiiv" ? undefined : "FounderOS <noreply@founderos.local>");
  const toList = Array.isArray(params.to) ? params.to : [params.to];

  // Always log in console mode, or when explicitly set
  if (provider === "console") {
    console.log("\n📧 [FounderOS Email]");
    console.log(`  To: ${toList.join(", ")}`);
    console.log(`  Subject: ${params.subject}`);
    console.log(`  Body: ${(params.text || params.html).slice(0, 180)}…`);
    if (params.attachments?.length) {
      console.log(
        `  Attachments: ${params.attachments.map((a) => a.filename).join(", ")}`
      );
    }
    console.log("");
    return { ok: true, id: `console-${Date.now()}` };
  }

  if (provider === "resend" || provider === "sendhiiv") {
    const isSendhiiv = provider === "sendhiiv";
    const key = isSendhiiv
      ? process.env.SENDHIIV_API_KEY
      : process.env.RESEND_API_KEY;
    if (!key) {
      const variable = isSendhiiv ? "SENDHIIV_API_KEY" : "RESEND_API_KEY";
      console.error(`${variable} missing`);
      return { ok: false, error: `${variable} missing` };
    }

    try {
      const payload: any = {
        to: toList,
        subject: params.subject,
        html: params.html,
        text: params.text,
      };

      // SendHiiv supplies a shared verified sender when `from` is omitted.
      // A custom `from` must only be used after its domain is verified.
      if (from) payload.from = from;

      if (params.attachments?.length) {
        payload.attachments = params.attachments.map((a) => ({
          filename: a.filename,
          content:
            typeof a.content === "string"
              ? a.content
              : a.content.toString("base64"),
          content_type: a.contentType || "application/pdf",
        }));
      }

      const endpoint = isSendhiiv
        ? "https://api.sendhiiv.com/api/v1/messages"
        : "https://api.resend.com/emails";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${key}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        console.error(`${provider} API error:`, data);
        return { ok: false, error: data?.message || `${provider} failed` };
      }
      return { ok: true, id: data.id };
    } catch (e: any) {
      console.error(`${provider} error:`, e);
      return { ok: false, error: e?.message || `${provider} exception` };
    }
  }

  console.warn(`Unknown EMAIL_PROVIDER: ${provider}`);
  return { ok: false, error: `Unknown provider: ${provider}` };
}

export async function sendOtpEmail(opts: { email: string; code: string }) {
  return sendEmail({
    to: opts.email,
    subject: `${opts.code} is your FounderOS verification code`,
    text: `Your FounderOS verification code is ${opts.code}. It expires in 10 minutes.`,
    html: `<div style="font-family:system-ui,sans-serif;max-width:480px;margin:0 auto;padding:24px"><h2 style="color:#176ED3">Verify your email</h2><p>Enter this code in FounderOS:</p><div style="font-size:32px;font-weight:700;letter-spacing:8px;padding:18px 0">${opts.code}</div><p style="color:#71717A">This code expires in 10 minutes. If you did not request it, you can ignore this email.</p></div>`,
  });
}

export async function sendPasswordResetEmail(opts: {
  email: string;
  resetUrl: string;
}) {
  return sendEmail({
    to: opts.email,
    subject: "Reset your FounderOS password",
    text: `Reset your FounderOS password using this link: ${opts.resetUrl}\n\nThis link expires in 30 minutes. If you did not request a reset, you can ignore this email.`,
    html: `<div style="font-family:system-ui,sans-serif;max-width:480px;margin:0 auto;padding:24px"><h2 style="color:#176ED3">Reset your password</h2><p>We received a request to reset your FounderOS password.</p><p style="margin:28px 0"><a href="${opts.resetUrl}" style="background:#176ED3;color:white;padding:12px 18px;border-radius:8px;text-decoration:none;font-weight:600">Choose a new password</a></p><p style="color:#71717A">This link expires in 30 minutes and can only be used once. If you did not request it, you can ignore this email.</p></div>`,
  });
}

export async function sendFounderInvitationEmail(opts: {
  email: string;
  inviterName: string;
  companyName: string;
  role: string;
  equity: number;
  invitationUrl: string;
  message?: string;
}) {
  return sendEmail({
    to: opts.email,
    subject: `${opts.inviterName} invited you to join ${opts.companyName} on FounderOS`,
    text: `You have been invited to join ${opts.companyName} as ${opts.role} with a proposed ${opts.equity}% equity allocation.\n\n${opts.message || ""}\n\nReview invitation: ${opts.invitationUrl}`,
    html: `<div style="font-family:system-ui,sans-serif;max-width:520px;margin:0 auto;padding:24px"><h2 style="color:#176ED3">Join ${opts.companyName}</h2><p>${opts.inviterName} invited you to join the founder workspace.</p><div style="padding:16px;background:#f4f4f5;border-radius:8px"><p><b>Role:</b> ${opts.role}</p><p><b>Proposed equity:</b> ${opts.equity}%</p>${opts.message ? `<p><b>Message:</b> ${opts.message}</p>` : ""}</div><p style="margin:28px 0"><a href="${opts.invitationUrl}" style="background:#176ED3;color:#fff;padding:12px 18px;border-radius:8px;text-decoration:none;font-weight:600">Review invitation</a></p><p style="color:#71717A">This invitation expires automatically and can only be accepted once.</p></div>`,
  });
}

export async function sendNotificationEmail(opts: {
  email: string;
  title: string;
  body?: string;
  link?: string;
}) {
  const appUrl = getAppUrl();
  const link = opts.link ? `${appUrl}${opts.link}` : appUrl;

  return sendEmail({
    to: opts.email,
    subject: `[FounderOS] ${opts.title}`,
    text: `${opts.title}\n\n${opts.body || ""}\n\nOpen: ${link}`,
    html: `
      <div style="font-family: system-ui, sans-serif; max-width: 480px; margin: 0 auto;">
        <h2 style="color: #176ED3;">${opts.title}</h2>
        <p style="color: #3f3f46; line-height: 1.5;">${opts.body || ""}</p>
        <p style="margin-top: 24px;">
          <a href="${link}" style="background: #176ED3; color: white; padding: 10px 16px; border-radius: 8px; text-decoration: none; font-weight: 600;">
            Open in FounderOS
          </a>
        </p>
        <p style="color: #a1a1aa; font-size: 12px; margin-top: 32px;">
          This is an automated message from FounderOS.
        </p>
      </div>
    `,
  });
}

/**
 * Send monthly report email with PDF attachment.
 */
export async function sendMonthlyReportEmail(opts: {
  to: string[];
  companyName: string;
  periodLabel: string;
  pdfBuffer: Buffer;
  filename: string;
}) {
  const appUrl = getAppUrl();

  return sendEmail({
    to: opts.to,
    subject: `[FounderOS] Monthly Report — ${opts.companyName} — ${opts.periodLabel}`,
    text: `Your FounderOS monthly report for ${opts.periodLabel} is attached.\n\nOpen the dashboard: ${appUrl}/dashboard`,
    html: `
      <div style="font-family: system-ui, sans-serif; max-width: 520px; margin: 0 auto;">
        <div style="background: #176ED3; color: white; padding: 20px 24px; border-radius: 12px 12px 0 0;">
          <h1 style="margin: 0; font-size: 18px;">Monthly Report</h1>
          <p style="margin: 6px 0 0; opacity: 0.9; font-size: 14px;">${opts.companyName} · ${opts.periodLabel}</p>
        </div>
        <div style="border: 1px solid #E4E4E7; border-top: none; padding: 24px; border-radius: 0 0 12px 12px;">
          <p style="color: #3f3f46; line-height: 1.55; margin: 0 0 16px;">
            Your automated monthly report is attached as a PDF. It includes founder performance,
            equity changes, verified defaults, and open work for the period.
          </p>
          <p style="margin: 0 0 24px;">
            <a href="${appUrl}/dashboard" style="background: #176ED3; color: white; padding: 10px 16px; border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 14px;">
              Open FounderOS
            </a>
          </p>
          <p style="color: #a1a1aa; font-size: 12px; margin: 0;">
            This report was generated automatically. Equity adjustments and verified defaults are permanent system records.
          </p>
        </div>
      </div>
    `,
    attachments: [
      {
        filename: opts.filename,
        content: opts.pdfBuffer,
        contentType: "application/pdf",
      },
    ],
  });
}
