import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const createTaskSchema = z.object({
  title: z.string().min(1, "Title is required").max(200),
  description: z.string().optional(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).default("MEDIUM"),
  status: z
    .enum(["DRAFT", "ASSIGNED"])
    .default("ASSIGNED"),
  assignedToId: z.string().min(1, "Assignee is required"),
  projectId: z.string().max(120).optional(),
  dueDate: z.string().datetime().optional().nullable(),
  estimatedHours: z.number().positive().optional().nullable(),
  acceptanceCriteria: z.string().optional(),
  deliverables: z.string().optional(),
  approvalRequired: z.boolean().default(false),
});

/**
 * GET /api/tasks
 * List tasks for the current founder's company.
 * Supports ?status= & ?assignee= & ?priority=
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
      return NextResponse.json({ error: "Founder profile not found" }, { status: 404 });
    }

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const assignee = searchParams.get("assignee");
    const priority = searchParams.get("priority");

    const where: any = { companyId: founder.companyId };
    if (status) where.status = status;
    if (assignee) where.assignedToId = assignee;
    if (priority) where.priority = priority;

    const tasks = await prisma.task.findMany({
      where,
      include: {
        assignedTo: { select: { id: true, name: true, photoUrl: true } },
        assignedBy: { select: { id: true, name: true } },
        _count: { select: { comments: true, activities: true } },
      },
      orderBy: [{ status: "asc" }, { dueDate: "asc" }, { createdAt: "desc" }],
    });

    return NextResponse.json({ tasks });
  } catch (error) {
    console.error("GET /api/tasks error:", error);
    return NextResponse.json({ error: "Failed to fetch tasks" }, { status: 500 });
  }
}

/**
 * POST /api/tasks
 * Create a new task + log "ASSIGNED" activity.
 */
export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const founder = await prisma.founder.findFirst({
      where: { userId: session.user.id },
    });
    if (!founder) {
      return NextResponse.json({ error: "Founder profile not found" }, { status: 404 });
    }

    const body = await req.json();
    const parsed = createTaskSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0].message },
        { status: 400 }
      );
    }

    const data = parsed.data;

    // Verify assignee belongs to same company
    const assignee = await prisma.founder.findFirst({
      where: { id: data.assignedToId, companyId: founder.companyId },
    });
    if (!assignee) {
      return NextResponse.json({ error: "Invalid assignee" }, { status: 400 });
    }

    const task = await prisma.$transaction(async (tx) => {
      const created = await tx.task.create({
        data: {
          companyId: founder.companyId,
          title: data.title,
          description: data.description,
          priority: data.priority,
          status: data.status,
          assignedById: founder.id,
          assignedToId: data.assignedToId,
          projectId: data.projectId || null,
          dueDate: data.dueDate ? new Date(data.dueDate) : null,
          originalDueDate: data.dueDate ? new Date(data.dueDate) : null,
          reviewerId: founder.id,
          estimatedHours: data.estimatedHours,
          acceptanceCriteria: data.acceptanceCriteria,
          deliverables: data.deliverables,
          approvalRequired: data.approvalRequired,
        },
        include: {
          assignedTo: { select: { id: true, name: true, photoUrl: true } },
          assignedBy: { select: { id: true, name: true } },
        },
      });

      await tx.taskActivity.create({
        data: {
          taskId: created.id,
          actorId: founder.id,
          action: "ASSIGNED",
          metadata: {
            assignedToId: data.assignedToId,
            assignedToName: assignee.name,
          },
        },
      });

      await tx.auditLog.create({
        data: {
          companyId: founder.companyId,
          actorId: session.user.id,
          action: "TASK_CREATED",
          targetType: "Task",
          targetId: created.id,
          metadata: { title: data.title, assignedToId: data.assignedToId },
        },
      });

      await tx.notification.create({
        data: {
          companyId: founder.companyId,
          recipientId: assignee.id,
          type: "TASK_ASSIGNED",
          title: `Task assigned: ${data.title}`,
          body: `${founder.name} assigned this task to you.`,
          link: `/dashboard/tasks/${created.id}`,
          metadata: { taskId: created.id },
        },
      });

      return created;
    });

    return NextResponse.json({ task }, { status: 201 });
  } catch (error) {
    console.error("POST /api/tasks error:", error);
    return NextResponse.json({ error: "Failed to create task" }, { status: 500 });
  }
}
