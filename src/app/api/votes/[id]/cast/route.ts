import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth(); if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const founder = await prisma.founder.findFirst({ where: { userId: session.user.id } }); if (!founder) return NextResponse.json({ error: "Founder profile not found" }, { status: 404 });
  const parsed = z.object({ optionId: z.string().min(1) }).safeParse(await req.json().catch(() => null)); if (!parsed.success) return NextResponse.json({ error: "Choose a valid option" }, { status: 400 });
  const { id } = await params; const proposal = await prisma.voteProposal.findFirst({ where: { id, companyId: founder.companyId }, include: { options: { select: { id: true } } } });
  if (!proposal) return NextResponse.json({ error: "Proposal not found" }, { status: 404 }); if (proposal.status !== "OPEN" || (proposal.closesAt && proposal.closesAt <= new Date())) return NextResponse.json({ error: "Voting is closed" }, { status: 409 }); if (!proposal.options.some((option) => option.id === parsed.data.optionId)) return NextResponse.json({ error: "Option does not belong to this proposal" }, { status: 400 });
  const existing = await prisma.voteBallot.findUnique({ where: { proposalId_voterId: { proposalId: id, voterId: founder.id } } }); if (existing) return NextResponse.json({ error: "You have already voted on this proposal" }, { status: 409 });
  const ballot = await prisma.$transaction(async (tx) => { const created = await tx.voteBallot.create({ data: { proposalId: id, optionId: parsed.data.optionId, voterId: founder.id } }); await tx.auditLog.create({ data: { companyId: founder.companyId, actorId: session.user.id!, action: "VOTE_CAST", targetType: "VoteProposal", targetId: id, metadata: proposal.isAnonymous ? { anonymous: true } : { voterId: founder.id, optionId: parsed.data.optionId } } }); return created; });
  return NextResponse.json({ success: true, ballotId: ballot.id });
}
