"use client";

import { useEffect, useState } from "react";
import { format } from "date-fns";
import { AlertTriangle, Play, Shield } from "lucide-react";

export default function AccountabilityPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/accountability/detect");
      const json = await res.json();
      setData(json);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const runDetection = async () => {
    setRunning(true);
    setResult(null);
    try {
      const res = await fetch("/api/accountability/detect", { method: "POST" });
      const json = await res.json();
      setResult(json.message || "Detection complete");
      await load();
    } catch {
      setResult("Detection failed");
    } finally {
      setRunning(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-sm text-[var(--color-text-tertiary)]">
        Loading accountability data…
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-text-primary)]">
            Accountability
          </h1>
          <p className="text-sm text-[var(--color-text-secondary)] mt-1">
            Verified defaults, progressive stages, and weekly contribution status.
          </p>
        </div>
        <button
          onClick={runDetection}
          disabled={running}
          className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-[var(--color-primary)] text-white text-sm font-semibold hover:bg-[var(--color-primary-hover)] disabled:opacity-50"
        >
          <Play className="w-4 h-4" />
          {running ? "Scanning…" : "Run overdue detection"}
        </button>
      </div>

      {result && (
        <div className="p-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-primary-soft)] text-sm text-[var(--color-primary)]">
          {result}
        </div>
      )}

      {/* Progressive stages legend */}
      <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
        <div className="flex items-center gap-2 mb-3">
          <Shield className="w-4 h-4 text-[var(--color-primary)]" />
          <h2 className="font-semibold text-[var(--color-text-primary)]">
            Progressive Accountability
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-sm">
          {[
            { stage: "1st Default", label: "Friendly Reminder" },
            { stage: "2nd Default", label: "Warning" },
            { stage: "3rd Default", label: "Performance Review" },
            { stage: "4th Default", label: "Equity Adjustment (−0.1%)" },
          ].map((s) => (
            <div
              key={s.stage}
              className="p-3 rounded-lg bg-[var(--color-surface-2)] border border-[var(--color-border)]"
            >
              <p className="text-xs text-[var(--color-text-tertiary)]">{s.stage}</p>
              <p className="font-medium text-[var(--color-text-primary)] mt-0.5">
                {s.label}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Founder table */}
      <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] overflow-hidden">
        <div className="px-5 py-3 border-b border-[var(--color-border)]">
          <h2 className="font-semibold text-[var(--color-text-primary)]">
            Team status
          </h2>
        </div>
        <div className="divide-y divide-[var(--color-border)]">
          {(data?.founders || []).map((f: any) => (
            <div key={f.id} className="px-5 py-4 flex flex-wrap items-center gap-4">
              <div className="w-9 h-9 rounded-full bg-[var(--color-primary)] text-white flex items-center justify-center text-sm font-semibold">
                {f.name.charAt(0)}
              </div>
              <div className="flex-1 min-w-[140px]">
                <p className="font-medium text-[var(--color-text-primary)]">
                  {f.name}
                </p>
                <p className="text-xs text-[var(--color-text-tertiary)]">
                  Equity {f.currentEquity}% · Score {f.contributionScore}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {f.defaultCount > 0 ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200">
                    <AlertTriangle className="w-3 h-3" />
                    {f.defaultCount} default{f.defaultCount !== 1 ? "s" : ""}
                  </span>
                ) : (
                  <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-teal-50 text-teal-700 border border-teal-200">
                    Clean record
                  </span>
                )}
              </div>
              {f.latestDefaults?.length > 0 && (
                <div className="w-full text-xs text-[var(--color-text-secondary)] pl-12">
                  Latest: {f.latestDefaults[0].stage.replace(/_/g, " ")} on “
                  {f.latestDefaults[0].task?.title}” ·{" "}
                  {format(new Date(f.latestDefaults[0].recordedAt), "MMM d")}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <p className="text-xs text-[var(--color-text-tertiary)]">
        Detection only records a verified default when a task is past due, has no
        approved extension, and has not already been marked. The 4th default
        automatically applies a permanent −0.1% equity adjustment.
      </p>
    </div>
  );
}
