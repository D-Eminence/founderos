"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, Users } from "lucide-react";

export default function TeamPage() {
  const [founders, setFounders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { fetch("/api/team").then((r) => r.json()).then((d) => setFounders(d.founders || [])).finally(() => setLoading(false)); }, []);
  return <div className="space-y-6">
    <div><h1 className="text-2xl font-bold text-[var(--color-text-primary)]">Founder transparency</h1><p className="mt-1 text-sm text-[var(--color-text-secondary)]">Everyone sees the same commitments, workload, delivery record, and accountability status.</p></div>
    {loading ? <p className="py-16 text-center text-sm text-[var(--color-text-tertiary)]">Loading team…</p> : founders.length === 0 ? <div className="rounded-xl border border-dashed border-[var(--color-border)] py-16 text-center"><Users className="mx-auto mb-3 h-8 w-8 text-[var(--color-text-tertiary)]"/><p>No founders found.</p></div> :
    <div className="overflow-x-auto rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]"><table className="w-full min-w-[900px] text-left text-sm"><thead className="border-b border-[var(--color-border)] bg-[var(--color-surface-2)] text-xs uppercase tracking-wide text-[var(--color-text-tertiary)]"><tr>{["Founder","Assigned","In progress","Completed","Overdue","Defaulted","Weekly content","Status"].map((h) => <th key={h} className="px-4 py-3 font-medium">{h}</th>)}</tr></thead><tbody className="divide-y divide-[var(--color-border)]">{founders.map((f) => <tr key={f.id} className="hover:bg-[var(--color-surface-2)]"><td className="px-4 py-4"><div className="flex items-center gap-3"><div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--color-primary)] font-semibold text-white">{f.name.charAt(0)}</div><div><p className="font-medium">{f.name}</p><p className="text-xs text-[var(--color-text-tertiary)]">{f.role} · Score {Math.round(f.contributionScore)}</p></div></div></td><td className="px-4">{f.assigned}</td><td className="px-4">{f.inProgress}</td><td className="px-4 text-emerald-700">{f.completed}</td><td className="px-4 text-red-600">{f.overdue}</td><td className="px-4 text-amber-700">{f.defaulted}</td><td className="px-4">{f.weeklyContent}</td><td className="px-4"><span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${f.contributionStatus === "ON_TRACK" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>{f.contributionStatus === "ON_TRACK" ? <CheckCircle2 className="h-3.5 w-3.5"/> : <AlertTriangle className="h-3.5 w-3.5"/>}{f.contributionStatus === "ON_TRACK" ? "On track" : "At risk"}</span></td></tr>)}</tbody></table></div>}
  </div>;
}
