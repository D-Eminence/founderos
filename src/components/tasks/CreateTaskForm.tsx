"use client";

import { useState, useEffect } from "react";
import { TASK_PRIORITIES, TASK_STATUSES } from "@/lib/tasks";

interface FounderOption {
  id: string;
  name: string;
}

interface Props {
  onCreated: (task: any) => void;
  onCancel: () => void;
}

export function CreateTaskForm({ onCreated, onCancel }: Props) {
  const [founders, setFounders] = useState<FounderOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    title: "",
    description: "",
    priority: "MEDIUM",
    status: "ASSIGNED",
    assignedToId: "",
    projectId: "",
    dueDate: "",
    estimatedHours: "",
    acceptanceCriteria: "",
    deliverables: "",
    approvalRequired: false,
  });

  useEffect(() => {
    // Load team members for assignee dropdown
    fetch("/api/team")
      .then((r) => r.json())
      .then((data) => {
        if (data.founders) {
          setFounders(data.founders);
          if (data.founders.length === 1) {
            setForm((f) => ({ ...f, assignedToId: data.founders[0].id }));
          }
        }
      })
      .catch(() => {});
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const payload = {
        ...form,
        estimatedHours: form.estimatedHours
          ? parseFloat(form.estimatedHours)
          : null,
        dueDate: form.dueDate
          ? new Date(form.dueDate).toISOString()
          : null,
      };

      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to create task");
        setLoading(false);
        return;
      }

      onCreated(data.task);
    } catch {
      setError("Something went wrong");
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-[var(--color-text-primary)] mb-1.5">
          Title *
        </label>
        <input
          name="title"
          required
          value={form.title}
          onChange={handleChange}
          placeholder="What needs to be done?"
          className="w-full h-11 px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-[var(--color-text-primary)] mb-1.5">
          Description
        </label>
        <textarea
          name="description"
          rows={3}
          value={form.description}
          onChange={handleChange}
          placeholder="Details, context, links…"
          className="w-full px-3 py-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] resize-none"
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium text-[var(--color-text-primary)] mb-1.5">
            Priority
          </label>
          <select
            name="priority"
            value={form.priority}
            onChange={handleChange}
            className="w-full h-11 px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
          >
            {TASK_PRIORITIES.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-[var(--color-text-primary)] mb-1.5">
            Status
          </label>
          <select
            name="status"
            value={form.status}
            onChange={handleChange}
            className="w-full h-11 px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
          >
            {TASK_STATUSES.filter((s) => ["DRAFT", "ASSIGNED"].includes(s.value)).map(
              (s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              )
            )}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-[var(--color-text-primary)] mb-1.5">Project or department</label>
        <input name="projectId" value={form.projectId} onChange={handleChange} placeholder="e.g. Product, Growth, Fundraising" className="w-full h-11 px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]" />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium text-[var(--color-text-primary)] mb-1.5">
            Assign to *
          </label>
          <select
            name="assignedToId"
            required
            value={form.assignedToId}
            onChange={handleChange}
            className="w-full h-11 px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
          >
            <option value="">Select founder</option>
            {founders.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-[var(--color-text-primary)] mb-1.5">
            Due date
          </label>
          <input
            name="dueDate"
            type="date"
            value={form.dueDate}
            onChange={handleChange}
            className="w-full h-11 px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-[var(--color-text-primary)] mb-1.5">
          Acceptance criteria
        </label>
        <textarea
          name="acceptanceCriteria"
          rows={2}
          value={form.acceptanceCriteria}
          onChange={handleChange}
          placeholder="What does “done” look like?"
          className="w-full px-3 py-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] resize-none"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-[var(--color-text-primary)] mb-1.5">Expected deliverable / supporting links</label>
        <textarea name="deliverables" rows={2} value={form.deliverables} onChange={handleChange} placeholder="Describe the evidence required and add any supporting links" className="w-full px-3 py-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] resize-none" />
        <p className="mt-1 text-xs text-[var(--color-text-tertiary)]">The assigning founder is the reviewer. Approved evidence is required before completion counts.</p>
      </div>

      <label className="flex items-center gap-2 cursor-pointer">
        <input
          type="checkbox"
          name="approvalRequired"
          checked={form.approvalRequired}
          onChange={handleChange}
          className="rounded border-[var(--color-border)]"
        />
        <span className="text-sm text-[var(--color-text-primary)]">
          Requires approval before completion
        </span>
      </label>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="flex justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="h-10 px-4 rounded-lg border border-[var(--color-border)] text-sm font-medium text-[var(--color-text-primary)] hover:bg-[var(--color-surface-2)]"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading}
          className="h-10 px-5 rounded-lg bg-[var(--color-primary)] text-white text-sm font-semibold hover:bg-[var(--color-primary-hover)] disabled:opacity-50"
        >
          {loading ? "Creating…" : "Create task"}
        </button>
      </div>
    </form>
  );
}
