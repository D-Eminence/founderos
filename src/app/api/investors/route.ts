import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const schema = z.object({
  name: z.string().min(1),
  email: z.string().email().optional().nullable(),
  firm: z.string().optional().nullable(),
  type: z.enum(["ANGEL", "VC", "STRATEGIC", "ADVISOR"]).default("ANGEL"),
  notes: z.string().optional().nullable(),
});

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const founder = await prisma.founder.findFirst({ where: { userId: session.user.id } });
    if (!founder) return NextResponse.json({ investors: [] });

    const investors = await prisma.investor.findMany({
      where: { companyId: founder.companyId },
      orderBy: { name: "asc" },
      include: { _count: { select: { updates: true } } },
    });
    return NextResponse.json({ investors });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const founder = await prisma.founder.findFirst({ where: { userId: session.user.id } });
    if (!founder) return NextResponse.json({ error: "Founder not found" }, { status: 404 });

    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 });

    const investor = await prisma.investor.create({
      data: { companyId: founder.companyId, ...parsed.data },
    });

    await prisma.auditLog.create({
      data: {
        companyId: founder.companyId,
        actorId: session.user.id,
        action: "INVESTOR_ADDED",
        targetType: "Investor",
        targetId: investor.id,
        metadata: { name: investor.name, type: investor.type },
      },
    });

    return NextResponse.json({ investor }, { status: 201 });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
