import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const founder = await prisma.founder.findFirst({ where: { userId: session.user.id } });
  if (!founder) return NextResponse.json({ error: "Founder not found" }, { status: 404 });

  const entries = await prisma.auditLog.findMany({
    where: { companyId: founder.companyId },
    orderBy: { createdAt: "desc" },
    take: 200,
  });
  return NextResponse.json({ entries });
}
