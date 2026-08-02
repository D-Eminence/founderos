"use client";

import { useEffect, useState } from "react";
import { TaskCard } from "@/components/tasks/TaskCard";
import { CreateTaskForm } from "@/components/tasks/CreateTaskForm";
import { TASK_STATUSES } from "@/lib/tasks";
import { Plus, X } from "lucide-react";

export default function TasksPage() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>("ALL");
  const [founderFilter, setFounderFilter] = useState("ALL");
  const [priorityFilter, setPriorityFilter] = useState("ALL");
  const [founders, setFounders] = useState<any[]>([]);
  const [showCreate, setShowCreate] = useState(false);

  const loadTasks = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/tasks");
      const data = await res.json();
      setTasks(data.tasks || []);
    } catch {
      setTasks([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  useEffect(() => { fetch("/api/team").then((r) => r.json()).then((d) => setFounders(d.founders || [])); }, []);

  const handleCreated = (task: any) => {
    setTasks((prev) => [task, ...prev]);
    setShowCreate(false);
  };

  const counts = TASK_STATUSES.reduce(
    (acc, s) => {
      acc[s.value] = tasks.filter((t) => t.status === s.value).length;
      return acc;
    },
    {} as Record<string, number>
  );
  const now = new Date();
  const visibleTasks = tasks.filter((task) => {
    const overdue = task.dueDate && new Date(task.dueDate) < now && !["COMPLETED", "REJECTED", "ARCHIVED"].includes(task.status);
    const statusMatch = filter === "ALL" || (filter === "OVERDUE" ? overdue : task.status === filter);
    return statusMatch && (founderFilter === "ALL" || task.assignedTo?.id === founderFilter) && (priorityFilter === "ALL" || task.priority === priorityFilter);
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-text-primary)]">
            Shared workboard
          </h1>
          <p className="text-sm text-[var(--color-text-secondary)] mt-1">
            Everything is tracked. Nothing is hidden.
          </p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-[var(--color-primary)] text-white text-sm font-semibold hover:bg-[var(--color-primary-hover)]"
        >
          <Plus className="w-4 h-4" />
          New task
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        <button
          onClick={() => setFilter("ALL")}
          className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
            filter === "ALL"
              ? "bg-[var(--color-primary)] text-white border-[var(--color-primary)]"
              : "bg-[var(--color-surface)] text-[var(--color-text-secondary)] border-[var(--color-border)] hover:bg-[var(--color-surface-2)]"
          }`}
        >
          All ({tasks.length})
        </button>
        <button onClick={() => setFilter("OVERDUE")} className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium border ${filter === "OVERDUE" ? "bg-red-600 text-white border-red-600" : "bg-[var(--color-surface)] text-red-600 border-[var(--color-border)]"}`}>Overdue ({tasks.filter((t) => t.dueDate && new Date(t.dueDate) < now && !["COMPLETED","REJECTED","ARCHIVED"].includes(t.status)).length})</button>
        {TASK_STATUSES.filter((s) => s.value !== "ARCHIVED").map((s) => (
          <button
            key={s.value}
            onClick={() => setFilter(s.value)}
            className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
              filter === s.value
                ? "bg-[var(--color-primary)] text-white border-[var(--color-primary)]"
                : "bg-[var(--color-surface)] text-[var(--color-text-secondary)] border-[var(--color-border)] hover:bg-[var(--color-surface-2)]"
            }`}
          >
            {s.label}
            {counts[s.value] ? ` (${counts[s.value]})` : ""}
          </button>
        ))}
      </div>

      <div className="grid gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:grid-cols-2">
        <select value={founderFilter} onChange={(e) => setFounderFilter(e.target.value)} className="h-10 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm"><option value="ALL">All founders</option>{founders.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}</select>
        <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)} className="h-10 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-sm"><option value="ALL">All priorities</option>{["URGENT","HIGH","MEDIUM","LOW"].map((p) => <option key={p} value={p}>{p}</option>)}</select>
      </div>

      {/* Create modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-semibold text-[var(--color-text-primary)]">
                Create task
              </h2>
              <button
                onClick={() => setShowCreate(false)}
                className="p-1 rounded-md hover:bg-[var(--color-surface-2)]"
              >
                <X className="w-5 h-5 text-[var(--color-text-secondary)]" />
              </button>
            </div>
            <CreateTaskForm
              onCreated={handleCreated}
              onCancel={() => setShowCreate(false)}
            />
          </div>
        </div>
      )}

      {/* Task list */}
      {loading ? (
        <div className="text-sm text-[var(--color-text-tertiary)] py-12 text-center">
          Loading tasks…
        </div>
      ) : visibleTasks.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] py-16 text-center">
          <p className="text-[var(--color-text-secondary)]">
            No tasks yet.
          </p>
          <button
            onClick={() => setShowCreate(true)}
            className="mt-3 text-sm font-medium text-[var(--color-primary)] hover:underline"
          >
            Create the first one
          </button>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {visibleTasks.map((task) => (
            <TaskCard key={task.id} task={task} />
          ))}
        </div>
      )}
    </div>
  );
}
