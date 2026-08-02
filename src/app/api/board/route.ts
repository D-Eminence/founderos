import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const memberSchema = z.object({
  name: z.string().min(1),
  email: z.string().email().optional().nullable(),
  role: z.enum(["DIRECTOR", "OBSERVER", "CHAIR"]).default("DIRECTOR"),
  independent: z.boolean().default(false),
  notes: z.string().optional().nullable(),
});

const meetingSchema = z.object({
  title: z.string().min(1),
  scheduledAt: z.string().datetime(),
  location: z.string().optional().nullable(),
  agenda: z.string().optional().nullable(),
});

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const founder = await prisma.founder.findFirst({ where: { userId: session.user.id } });
    if (!founder) return NextResponse.json({ members: [], meetings: [] });

    const [members, meetings] = await Promise.all([
      prisma.boardMember.findMany({
        where: { companyId: founder.companyId },
        orderBy: { name: "asc" },
      }),
      prisma.boardMeeting.findMany({
        where: { companyId: founder.companyId },
        orderBy: { scheduledAt: "desc" },
        take: 20,
      }),
    ]);
    return NextResponse.json({ members, meetings });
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
    const kind = body.kind as string;

    if (kind === "member") {
      const parsed = memberSchema.safeParse(body);
      if (!parsed.success) return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 });
      const member = await prisma.boardMember.create({
        data: { companyId: founder.companyId, ...parsed.data },
      });
      return NextResponse.json({ member }, { status: 201 });
    }

    if (kind === "meeting") {
      const parsed = meetingSchema.safeParse(body);
      if (!parsed.success) return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 });
      const meeting = await prisma.boardMeeting.create({
        data: {
          companyId: founder.companyId,
          title: parsed.data.title,
          scheduledAt: new Date(parsed.data.scheduledAt),
          location: parsed.data.location,
          agenda: parsed.data.agenda,
        },
      });
      return NextResponse.json({ meeting }, { status: 201 });
    }

    return NextResponse.json({ error: "kind must be member or meeting" }, { status: 400 });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
