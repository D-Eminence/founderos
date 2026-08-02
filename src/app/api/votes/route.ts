import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const createSchema = z.object({
  title: z.string().min(3).max(200),
  description: z.string().optional(),
  category: z
    .enum([
      "MAJOR_DECISION",
      "EQUITY_REVIEW",
      "POLICY_CHANGE",
      "FEATURE_ROADMAP",
      "HIRING",
      "FUNDING",
    ])
    .default("MAJOR_DECISION"),
  isAnonymous: z.boolean().default(false),
  requiredMajority: z.number().min(0.5).max(1).default(0.5),
  closesAt: z.string().datetime().optional().nullable(),
  options: z.array(z.string().min(1)).min(2).max(6),
});

async function getFounder(userId: string) {
  return prisma.founder.findFirst({ where: { userId } });
}

/**
 * GET /api/votes — list proposals for the company
 */
export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const founder = await getFounder(session.user.id);
    if (!founder) {
      return NextResponse.json({ proposals: [] });
    }

    const proposals = await prisma.voteProposal.findMany({
      where: { companyId: founder.companyId },
      include: {
        options: {
          orderBy: { sortOrder: "asc" },
          include: { _count: { select: { ballots: true } } },
        },
        _count: { select: { ballots: true } },
        ballots: {
          where: { voterId: founder.id },
          select: { optionId: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      proposals,
      currentFounderId: founder.id,
    });
  } catch (error) {
    console.error("Votes GET error:", error);
    return NextResponse.json({ error: "Failed to load votes" }, { status: 500 });
  }
}

/**
 * POST /api/votes — create a proposal
 */
export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const founder = await getFounder(session.user.id);
    if (!founder) {
      return NextResponse.json({ error: "Founder not found" }, { status: 404 });
    }

    const body = await req.json();
    const parsed = createSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0].message },
        { status: 400 }
      );
    }

    const data = parsed.data;

    const proposal = await prisma.$transaction(async (tx) => {
      const created = await tx.voteProposal.create({
        data: {
          companyId: founder.companyId,
          createdById: founder.id,
          title: data.title,
          description: data.description,
          category: data.category,
          isAnonymous: data.isAnonymous,
          requiredMajority: data.requiredMajority,
          closesAt: data.closesAt ? new Date(data.closesAt) : null,
          options: {
            create: data.options.map((label, i) => ({
              label,
              sortOrder: i,
            })),
          },
        },
        include: { options: true },
      });

      // Notify other founders
      const others = await tx.founder.findMany({
        where: {
          companyId: founder.companyId,
          id: { not: founder.id },
          hasCompletedOnboarding: true,
        },
      });
      for (const o of others) {
        await tx.notification.create({
          data: {
            companyId: founder.companyId,
            recipientId: o.id,
            type: "VOTE_OPENED",
            title: "New vote opened",
            body: data.title,
            link: `/dashboard/voting`,
            metadata: { proposalId: created.id },
          },
        });
      }

      await tx.auditLog.create({
        data: {
          companyId: founder.companyId,
          actorId: session.user.id,
          action: "VOTE_CREATED",
          targetType: "VoteProposal",
          targetId: created.id,
          metadata: { title: data.title, category: data.category },
        },
      });

      return created;
    });

    return NextResponse.json({ proposal }, { status: 201 });
  } catch (error) {
    console.error("Votes POST error:", error);
    return NextResponse.json({ error: "Failed to create vote" }, { status: 500 });
  }
}
