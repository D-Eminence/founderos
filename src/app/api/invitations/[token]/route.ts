import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { hashInvitationToken } from "@/lib/invitations";

async function invitationFor(rawToken: string) {
  return prisma.founderInvitation.findUnique({
    where: { tokenHash: hashInvitationToken(rawToken) },
    include: { company: { select: { id: true, name: true, stage: true, industry: true } } },
  });
}

export async function GET(_: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const invitation = await invitationFor(token);
  if (!invitation || invitation.revokedAt || invitation.acceptedAt || invitation.expiresAt < new Date()) {
    return NextResponse.json({ error: "This invitation is invalid, expired, or already used" }, { status: 410 });
  }
  return NextResponse.json({ invitation: { email: invitation.email, proposedRole: invitation.proposedRole, primaryResponsibility: invitation.primaryResponsibility, proposedEquity: invitation.proposedEquity, personalMessage: invitation.personalMessage, expiresAt: invitation.expiresAt, company: invitation.company } });
}

export async function POST(_: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  const session = await auth();
  if (!session?.user?.id || !session.user.email) return NextResponse.json({ error: "Sign in with the invited email first" }, { status: 401 });
  const { token } = await params;
  const invitation = await invitationFor(token);
  if (!invitation || invitation.revokedAt || invitation.acceptedAt || invitation.expiresAt < new Date()) return NextResponse.json({ error: "This invitation is invalid, expired, or already used" }, { status: 410 });
  if (session.user.email.toLowerCase() !== invitation.email) return NextResponse.json({ error: "Sign in using the email address that received this invitation" }, { status: 403 });
  const existing = await prisma.founder.findFirst({ where: { userId: session.user.id } });
  if (existing) return NextResponse.json({ error: existing.companyId === invitation.companyId ? "You already belong to this workspace" : "This account already belongs to another workspace. Workspace switching is not enabled." }, { status: 409 });
  const membership = await prisma.$transaction(async (tx) => {
    const created = await tx.founder.create({ data: { userId: session.user.id!, companyId: invitation.companyId, name: session.user.name || invitation.email, email: invitation.email, role: invitation.proposedRole, primaryResponsibility: invitation.primaryResponsibility, currentEquity: invitation.proposedEquity } });
    await tx.founderInvitation.update({ where: { id: invitation.id }, data: { acceptedAt: new Date() } });
    await tx.auditLog.create({ data: { companyId: invitation.companyId, actorId: session.user.id!, action: "FOUNDER_INVITATION_ACCEPTED", targetType: "FounderInvitation", targetId: invitation.id, metadata: { founderId: created.id } } });
    return created;
  });
  return NextResponse.json({ success: true, founderId: membership.id });
}
