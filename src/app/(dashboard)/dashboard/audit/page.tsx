"use client";
import { useEffect, useState } from "react";
import { format } from "date-fns";
export default function AuditPage() {
  const [entries, setEntries] = useState<any[]>([]); useEffect(() => { fetch("/api/audit").then((r) => r.json()).then((d) => setEntries(d.entries || [])); }, []);
  return <div className="space-y-6"><div><h1 className="text-2xl font-bold">Audit log</h1><p className="mt-1 text-sm text-[var(--color-text-secondary)]">Permanent company record. Corrections create new entries; history is never silently replaced.</p></div><div className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">{entries.length === 0 ? <p className="p-10 text-center text-sm text-[var(--color-text-tertiary)]">No audit entries yet.</p> : <div className="divide-y divide-[var(--color-border)]">{entries.map((e) => <div key={e.id} className="grid gap-2 p-4 text-sm sm:grid-cols-[160px_1fr_180px]"><b>{e.action.replaceAll("_", " ")}</b><span>{e.targetType} · {e.targetId}</span><time className="text-[var(--color-text-tertiary)] sm:text-right">{format(new Date(e.createdAt), "MMM d, yyyy · HH:mm")}</time></div>)}</div>}</div></div>;
}
