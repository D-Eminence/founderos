"use client";

import Link from "next/link";
import { StatusPill } from "./StatusPill";
import { getPriorityMeta } from "@/lib/tasks";
import { format } from "date-fns";

interface TaskCardProps {
  task: {
    id: string;
    title: string;
    status: string;
    priority: string;
    dueDate?: string | Date | null;
    assignedTo?: { id: string; name: string; photoUrl?: string | null } | null;
    assignedBy?: { id: string; name: string } | null;
    createdAt?: string | Date;
    reviewStatus?: string | null;
    deliverables?: string | null;
    _count?: { comments: number; activities?: number };
  };
}

export function TaskCard({ task }: TaskCardProps) {
  const priority = getPriorityMeta(task.priority);
  const isOverdue =
    task.dueDate &&
    new Date(task.dueDate) < new Date() &&
    !["COMPLETED", "ARCHIVED", "DEFAULTED"].includes(task.status);

  return (
    <Link
      href={`/dashboard/tasks/${task.id}`}
      className="block p-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] hover:border-[var(--color-border-strong)] hover:shadow-sm transition-all"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-semibold text-[var(--color-text-primary)] truncate">
            {task.title}
          </h3>
          <div className="flex items-center gap-2 mt-2 flex-wrap">
            <StatusPill status={task.status} />
            <span className={`text-xs font-medium ${priority.color}`}>
              {priority.label}
            </span>
            {task.dueDate && (
              <span
                className={`text-xs ${
                  isOverdue
                    ? "text-red-600 font-medium"
                    : "text-[var(--color-text-tertiary)]"
                }`}
              >
                {isOverdue ? "Overdue · " : "Due "}
                {format(new Date(task.dueDate), "MMM d")}
              </span>
            )}
          </div>
        </div>

        {task.assignedTo && (
          <div
            className="w-8 h-8 rounded-full bg-[var(--color-primary)] text-white flex items-center justify-center text-xs font-semibold shrink-0"
            title={task.assignedTo.name}
          >
            {task.assignedTo.name.charAt(0).toUpperCase()}
          </div>
        )}
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 border-t border-[var(--color-border)] pt-3 text-xs text-[var(--color-text-secondary)]">
        <span>Assignee: <b className="text-[var(--color-text-primary)]">{task.assignedTo?.name || "Unassigned"}</b></span>
        <span>Assigned by: <b className="text-[var(--color-text-primary)]">{task.assignedBy?.name || "Unknown"}</b></span>
        {task.reviewStatus && <span>Review: <b>{task.reviewStatus.replaceAll("_", " ")}</b></span>}
        <span>{task._count?.activities || 0} recorded action{task._count?.activities === 1 ? "" : "s"}</span>
      </div>

      {task._count && task._count.comments > 0 && (
        <p className="mt-2 text-xs text-[var(--color-text-tertiary)]">
          {task._count.comments} comment{task._count.comments !== 1 ? "s" : ""}
        </p>
      )}
    </Link>
  );
}
