"use client";

import { useEffect, useState } from "react";
import { format } from "date-fns";

export default function EquityPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/equity")
      .then((r) => r.json())
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="py-20 text-center text-sm text-[var(--color-text-tertiary)]">
        Loading equity…
      </div>
    );
  }

  const founders = data?.founders || [];
  const adjustments = data?.adjustments || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[var(--color-text-primary)]">
          Equity
        </h1>
        <p className="text-sm text-[var(--color-text-secondary)] mt-1">
          Current ownership and permanent adjustment history. Adjustments are never silent.
        </p>
      </div>

      {/* Cap table style cards */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {founders.map((f: any) => (
          <div
            key={f.id}
            className={`p-5 rounded-xl border bg-[var(--color-surface)] ${
              f.id === data?.currentFounderId
                ? "border-[var(--color-primary)]"
                : "border-[var(--color-border)]"
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[var(--color-primary)] text-white flex items-center justify-center font-semibold">
                {f.name.charAt(0)}
              </div>
              <div>
                <p className="font-medium text-[var(--color-text-primary)]">
                  {f.name}
                  {f.id === data?.currentFounderId && (
                    <span className="ml-2 text-xs text-[var(--color-primary)]">You</span>
                  )}
                </p>
                <p className="text-xs text-[var(--color-text-tertiary)]">{f.role}</p>
              </div>
            </div>
            <p className="mt-4 text-3xl font-bold text-[var(--color-text-primary)]">
              {Number(f.currentEquity).toFixed(1)}%
            </p>
            <p className="text-xs text-[var(--color-text-tertiary)] mt-1">
              Contribution score {f.contributionScore}
            </p>
            {/* Simple bar */}
            <div className="mt-3 h-1.5 rounded-full bg-[var(--color-border)] overflow-hidden">
              <div
                className="h-full bg-[var(--color-primary)] rounded-full"
                style={{ width: `${Math.min(100, f.currentEquity * 2)}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      <p className="text-sm text-[var(--color-text-secondary)]">
        Total allocated:{" "}
        <span className="font-medium text-[var(--color-text-primary)]">
          {Number(data?.totalEquityAllocated || 0).toFixed(1)}%
        </span>
      </p>

      {/* History */}
      <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] overflow-hidden">
        <div className="px-5 py-3 border-b border-[var(--color-border)]">
          <h2 className="font-semibold text-[var(--color-text-primary)]">
            Adjustment history
          </h2>
          <p className="text-xs text-[var(--color-text-tertiary)] mt-0.5">
            Permanent records — cannot be reversed by task completion
          </p>
        </div>

        {adjustments.length === 0 ? (
          <div className="px-5 py-10 text-center text-sm text-[var(--color-text-tertiary)]">
            No equity adjustments yet
          </div>
        ) : (
          <div className="divide-y divide-[var(--color-border)]">
            {adjustments.map((a: any) => (
              <div key={a.id} className="px-5 py-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-medium text-[var(--color-text-primary)]">
                      {a.founder?.name}
                    </p>
                    <p className="text-sm text-[var(--color-text-secondary)] mt-0.5">
                      {a.reason}
                    </p>
                    <p className="text-xs text-[var(--color-text-tertiary)] mt-1">
                      Clause: {a.agreementClause} ·{" "}
                      {format(new Date(a.appliedAt), "MMM d, yyyy · HH:mm")}
                    </p>
                  </div>
                  <div className="text-right">
                    <p
                      className={`text-lg font-bold ${
                        a.delta < 0 ? "text-red-600" : "text-teal-600"
                      }`}
                    >
                      {a.delta > 0 ? "+" : ""}
                      {a.delta}%
                    </p>
                    <p className="text-xs text-[var(--color-text-tertiary)]">
                      {a.previousEquity}% → {a.newEquity}%
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
