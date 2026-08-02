"use client";
import { useEffect, useState } from "react";
import { formatDistanceToNow } from "date-fns";
import Link from "next/link";
export default function ActivityPage() {
  const [items, setItems] = useState<any[]>([]); const [loading, setLoading] = useState(true);
  useEffect(() => { fetch("/api/activity").then((r) => r.json()).then((d) => setItems(d.activities || [])).finally(() => setLoading(false)); }, []);
  return <div className="max-w-3xl space-y-6"><div><h1 className="text-2xl font-bold">Company activity</h1><p className="mt-1 text-sm text-[var(--color-text-secondary)]">A shared, chronological record of founder commitments and task actions.</p></div><div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">{loading ? <p className="p-10 text-center text-sm">Loading activity…</p> : items.length === 0 ? <p className="p-10 text-center text-sm text-[var(--color-text-tertiary)]">No recorded activity yet.</p> : <div className="divide-y divide-[var(--color-border)]">{items.map((item) => <div key={item.id} className="flex gap-3 p-4"><div className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[var(--color-primary)]"/><div><p className="text-sm"><b>{item.actorName}</b> {item.action.toLowerCase().replaceAll("_", " ")} on <Link href={`/dashboard/tasks/${item.task.id}`} className="font-medium text-[var(--color-primary)]">{item.task.title}</Link></p><p className="mt-1 text-xs text-[var(--color-text-tertiary)]">{formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}</p></div></div>)}</div>}</div></div>;
}
