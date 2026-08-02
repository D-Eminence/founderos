import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { createInvitationToken, invitationUrl } from "@/lib/invitations";
import { sendFounderInvitationEmail } from "@/lib/email";

const schema = z.object({
  email: z.string().email(), proposedRole: z.string().min(2),
  primaryResponsibility: z.string().min(3), proposedEquity: z.coerce.number().positive().max(100),
  personalMessage: z.string().max(1000).optional(), expiresInDays: z.coerce.number().int().min(1).max(30).default(7),
});

async function currentFounder(userId: string) {
  return prisma.founder.findFirst({ where: { userId }, include: { company: true } });
}

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const founder = await currentFounder(session.user.id);
  if (!founder) return NextResponse.json({ error: "Founder profile not found" }, { status: 404 });
  const invitations = await prisma.founderInvitation.findMany({ where: { companyId: founder.companyId }, orderBy: { createdAt: "desc" } });
  return NextResponse.json({ invitations });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const founder = await currentFounder(session.user.id);
  if (!founder) return NextResponse.json({ error: "Founder profile not found" }, { status: 404 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 });
  const data = parsed.data; const email = data.email.toLowerCase().trim();
  const duplicate = await prisma.founder.findFirst({ where: { companyId: founder.companyId, email } });
  if (duplicate) return NextResponse.json({ error: "This person is already a founder in the workspace" }, { status: 409 });
  const active = await prisma.founderInvitation.findFirst({ where: { companyId: founder.companyId, email, acceptedAt: null, revokedAt: null, expiresAt: { gt: new Date() } } });
  if (active) return NextResponse.json({ error: "An active invitation already exists for this email" }, { status: 409 });
  const equity = await prisma.founder.aggregate({ where: { companyId: founder.companyId }, _sum: { currentEquity: true } });
  if ((equity._sum.currentEquity || 0) + data.proposedEquity > 100.0001) return NextResponse.json({ error: "Proposed equity would make the workspace total exceed 100%" }, { status: 400 });
  const { rawToken, tokenHash } = createInvitationToken();
  const invitation = await prisma.$transaction(async (tx) => {
    const created = await tx.founderInvitation.create({ data: { companyId: founder.companyId, invitedById: founder.id, email, proposedRole: data.proposedRole, primaryResponsibility: data.primaryResponsibility, proposedEquity: data.proposedEquity, personalMessage: data.personalMessage, tokenHash, expiresAt: new Date(Date.now() + data.expiresInDays * 86400000) } });
    await tx.auditLog.create({ data: { companyId: founder.companyId, actorId: session.user.id!, action: "FOUNDER_INVITED", targetType: "FounderInvitation", targetId: created.id, metadata: { email, proposedRole: data.proposedRole, proposedEquity: data.proposedEquity } } });
    return created;
  });
  const sent = await sendFounderInvitationEmail({ email, inviterName: founder.name, companyName: founder.company.name, role: data.proposedRole, equity: data.proposedEquity, invitationUrl: invitationUrl(rawToken), message: data.personalMessage });
  if (!sent.ok) return NextResponse.json({ error: "Invitation saved, but email delivery failed", invitationId: invitation.id }, { status: 502 });
  return NextResponse.json({ invitation }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const founder = await currentFounder(session.user.id);
  if (!founder) return NextResponse.json({ error: "Founder profile not found" }, { status: 404 });
  const parsed = z.object({ id: z.string(), action: z.enum(["RESEND", "REVOKE"]) }).safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid invitation action" }, { status: 400 });
  const invitation = await prisma.founderInvitation.findFirst({ where: { id: parsed.data.id, companyId: founder.companyId, acceptedAt: null } });
  if (!invitation || invitation.revokedAt) return NextResponse.json({ error: "Invitation is no longer active" }, { status: 410 });
  if (parsed.data.action === "REVOKE") {
    await prisma.$transaction([
      prisma.founderInvitation.update({ where: { id: invitation.id }, data: { revokedAt: new Date() } }),
      prisma.auditLog.create({ data: { companyId: founder.companyId, actorId: session.user.id, action: "FOUNDER_INVITATION_REVOKED", targetType: "FounderInvitation", targetId: invitation.id } }),
    ]);
    return NextResponse.json({ success: true });
  }
  const { rawToken, tokenHash } = createInvitationToken();
  const updated = await prisma.founderInvitation.update({ where: { id: invitation.id }, data: { tokenHash, expiresAt: new Date(Date.now() + 7 * 86400000) } });
  const sent = await sendFounderInvitationEmail({ email: updated.email, inviterName: founder.name, companyName: founder.company.name, role: updated.proposedRole, equity: updated.proposedEquity, invitationUrl: invitationUrl(rawToken), message: updated.personalMessage || undefined });
  if (!sent.ok) return NextResponse.json({ error: "Invitation updated, but email delivery failed" }, { status: 502 });
  await prisma.auditLog.create({ data: { companyId: founder.companyId, actorId: session.user.id, action: "FOUNDER_INVITATION_RESENT", targetType: "FounderInvitation", targetId: invitation.id } });
  return NextResponse.json({ success: true });
}
