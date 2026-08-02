"use client";

import { useEffect, useState } from "react";
import { format } from "date-fns";

const LEVEL_COLORS: Record<string, string> = {
  EXCELLENT: "text-emerald-600 bg-emerald-50 border-emerald-200",
  GOOD: "text-teal-700 bg-teal-50 border-teal-200",
  NEEDS_ATTENTION: "text-amber-700 bg-amber-50 border-amber-200",
  POOR: "text-orange-700 bg-orange-50 border-orange-200",
  CRITICAL: "text-red-700 bg-red-50 border-red-200",
};

export default function ContributionPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [recomputing, setRecomputing] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/contribution");
      setData(await res.json());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const recompute = async () => {
    setRecomputing(true);
    await fetch("/api/contribution", { method: "POST" });
    await load();
    setRecomputing(false);
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-sm text-[var(--color-text-tertiary)]">
        Loading contribution scores…
      </div>
    );
  }

  const mine = data?.myBreakdown;
  const founders = data?.founders || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-text-primary)]">
            Contribution
          </h1>
          <p className="text-sm text-[var(--color-text-secondary)] mt-1">
            Scores are computed from task completion, on-time rate, weekly requirements, and defaults.
          </p>
        </div>
        <button
          onClick={recompute}
          disabled={recomputing}
          className="h-10 px-4 rounded-lg border border-[var(--color-border)] text-sm font-medium hover:bg-[var(--color-surface-2)] disabled:opacity-50"
        >
          {recomputing ? "Recomputing…" : "Recompute scores"}
        </button>
      </div>

      {/* My breakdown */}
      {mine && (
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
          <div className="flex flex-wrap items-center gap-4">
            <div>
              <p className="text-sm text-[var(--color-text-secondary)]">Your overall score</p>
              <p className="text-4xl font-bold text-[var(--color-text-primary)] mt-1">
                {mine.overall}
              </p>
            </div>
            <span
              className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                LEVEL_COLORS[mine.level] || ""
              }`}
            >
              {mine.level.replace("_", " ")}
            </span>
          </div>
          <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
            {[
              { label: "Task completion", value: `${mine.taskCompletion}%` },
              { label: "On-time rate", value: `${mine.onTimeRate}%` },
              { label: "Weekly requirement", value: `${mine.weeklyRequirement}%` },
              { label: "Default penalty", value: `−${mine.defaultPenalty}` },
            ].map((item) => (
              <div key={item.label}>
                <p className="text-[var(--color-text-tertiary)]">{item.label}</p>
                <p className="font-semibold text-[var(--color-text-primary)] mt-0.5">
                  {item.value}
                </p>
              </div>
            ))}
          </div>
          <div className="mt-4 flex gap-6 text-sm">
            <div>
              <span className="text-[var(--color-text-tertiary)]">Weekly </span>
              <span className="font-medium">{mine.weekly}</span>
            </div>
            <div>
              <span className="text-[var(--color-text-tertiary)]">Monthly </span>
              <span className="font-medium">{mine.monthly}</span>
            </div>
          </div>
        </div>
      )}

      {/* Team ranking */}
      <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] overflow-hidden">
        <div className="px-5 py-3 border-b border-[var(--color-border)]">
          <h2 className="font-semibold text-[var(--color-text-primary)]">Team ranking</h2>
        </div>
        <div className="divide-y divide-[var(--color-border)]">
          {founders.map((f: any, i: number) => (
            <div key={f.id} className="px-5 py-3 flex items-center gap-4">
              <span className="text-sm font-medium text-[var(--color-text-tertiary)] w-6">
                #{i + 1}
              </span>
              <div className="w-8 h-8 rounded-full bg-[var(--color-primary)] text-white flex items-center justify-center text-xs font-semibold">
                {f.name.charAt(0)}
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-[var(--color-text-primary)]">
                  {f.name}
                  {f.id === data?.currentFounderId && (
                    <span className="ml-2 text-xs text-[var(--color-primary)]">You</span>
                  )}
                </p>
              </div>
              <div className="text-right">
                <p className="font-semibold text-[var(--color-text-primary)]">
                  {f.contributionScore}
                </p>
                <p className="text-xs text-[var(--color-text-tertiary)]">
                  W {f.weeklyScore} · M {f.monthlyScore}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
