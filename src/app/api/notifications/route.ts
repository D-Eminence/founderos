import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

/**
 * GET /api/notifications
 * List notifications for the current founder.
 */
export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const founder = await prisma.founder.findFirst({
      where: { userId: session.user.id },
    });
    if (!founder) {
      return NextResponse.json({ notifications: [], unread: 0 });
    }

    const { searchParams } = new URL(req.url);
    const unreadOnly = searchParams.get("unread") === "1";

    const where: any = { recipientId: founder.id };
    if (unreadOnly) where.readAt = null;

    const notifications = await prisma.notification.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    const unread = await prisma.notification.count({
      where: { recipientId: founder.id, readAt: null },
    });

    return NextResponse.json({ notifications, unread });
  } catch (error) {
    console.error("Notifications error:", error);
    return NextResponse.json({ error: "Failed to load notifications" }, { status: 500 });
  }
}

/**
 * PATCH /api/notifications
 * Mark notifications as read. Body: { ids?: string[], all?: boolean }
 */
export async function PATCH(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const founder = await prisma.founder.findFirst({
      where: { userId: session.user.id },
    });
    if (!founder) {
      return NextResponse.json({ error: "Founder not found" }, { status: 404 });
    }

    const body = await req.json();
    const now = new Date();

    if (body.all) {
      await prisma.notification.updateMany({
        where: { recipientId: founder.id, readAt: null },
        data: { readAt: now },
      });
    } else if (Array.isArray(body.ids) && body.ids.length > 0) {
      await prisma.notification.updateMany({
        where: {
          id: { in: body.ids },
          recipientId: founder.id,
        },
        data: { readAt: now },
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Mark read error:", error);
    return NextResponse.json({ error: "Failed to update" }, { status: 500 });
  }
}
