import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const founder = await prisma.founder.findFirst({
      where: { userId: session.user.id },
      select: { companyId: true },
    });
    if (!founder) {
      return NextResponse.json({ error: "Founder not found" }, { status: 404 });
    }

    const [activities, people] = await Promise.all([
      prisma.taskActivity.findMany({
        where: { task: { companyId: founder.companyId } },
        include: { task: { select: { id: true, title: true } } },
        orderBy: { createdAt: "desc" },
        take: 100,
      }),
      prisma.founder.findMany({
        where: { companyId: founder.companyId },
        select: { id: true, name: true },
      }),
    ]);
    const names = new Map(people.map((person: any) => [person.id, person.name]));

    return NextResponse.json({
      activities: activities.map((activity: any) => ({
        ...activity,
        actorName: names.get(activity.actorId) || "System",
      })),
    });
  } catch (error) {
    console.error("GET /api/activity error:", error);
    return NextResponse.json({ error: "Failed to load activity" }, { status: 500 });
  }
}
