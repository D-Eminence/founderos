"use client";

import { useEffect, useState } from "react";
import { format } from "date-fns";
import { Plus, X } from "lucide-react";

const CATEGORIES = [
  { value: "MAJOR_DECISION", label: "Major Decision" },
  { value: "EQUITY_REVIEW", label: "Equity Review" },
  { value: "POLICY_CHANGE", label: "Policy Change" },
  { value: "FEATURE_ROADMAP", label: "Feature Roadmap" },
  { value: "HIRING", label: "Hiring" },
  { value: "FUNDING", label: "Funding" },
];

export default function VotingPage() {
  const [proposals, setProposals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [casting, setCasting] = useState<string | null>(null);

  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "MAJOR_DECISION",
    isAnonymous: false,
    requiredMajority: 0.5,
    options: ["Yes", "No"],
  });

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/votes");
      const data = await res.json();
      setProposals(data.proposals || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const createProposal = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/votes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setShowCreate(false);
      setForm({
        title: "",
        description: "",
        category: "MAJOR_DECISION",
        isAnonymous: false,
        requiredMajority: 0.5,
        options: ["Yes", "No"],
      });
      await load();
    }
  };

  const castVote = async (proposalId: string, optionId: string) => {
    setCasting(proposalId);
    try {
      await fetch(`/api/votes/${proposalId}/cast`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ optionId }),
      });
      await load();
    } finally {
      setCasting(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-text-primary)]">
            Voting
          </h1>
          <p className="text-sm text-[var(--color-text-secondary)] mt-1">
            Major decisions, equity reviews, policy changes — recorded and transparent.
          </p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-[var(--color-primary)] text-white text-sm font-semibold hover:bg-[var(--color-primary-hover)]"
        >
          <Plus className="w-4 h-4" />
          New proposal
        </button>
      </div>

      {/* Create modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">New vote proposal</h2>
              <button onClick={() => setShowCreate(false)}>
                <X className="w-5 h-5 text-[var(--color-text-secondary)]" />
              </button>
            </div>
            <form onSubmit={createProposal} className="space-y-4">
              <input
                required
                placeholder="Title"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full h-11 px-3 rounded-lg border border-[var(--color-border)]"
              />
              <textarea
                placeholder="Description (optional)"
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[var(--color-border)] resize-none"
              />
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full h-11 px-3 rounded-lg border border-[var(--color-border)]"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Options</label>
                {form.options.map((opt, i) => (
                  <input
                    key={i}
                    value={opt}
                    onChange={(e) => {
                      const options = [...form.options];
                      options[i] = e.target.value;
                      setForm({ ...form, options });
                    }}
                    className="w-full h-10 px-3 mb-2 rounded-lg border border-[var(--color-border)]"
                  />
                ))}
                {form.options.length < 6 && (
                  <button
                    type="button"
                    onClick={() =>
                      setForm({ ...form, options: [...form.options, ""] })
                    }
                    className="text-sm text-[var(--color-primary)]"
                  >
                    + Add option
                  </button>
                )}
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.isAnonymous}
                  onChange={(e) =>
                    setForm({ ...form, isAnonymous: e.target.checked })
                  }
                />
                Anonymous voting
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  className="h-10 px-4 rounded-lg border border-[var(--color-border)] text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-10 px-5 rounded-lg bg-[var(--color-primary)] text-white text-sm font-semibold"
                >
                  Open vote
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading ? (
        <p className="text-sm text-[var(--color-text-tertiary)] py-12 text-center">
          Loading…
        </p>
      ) : proposals.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[var(--color-border)] py-16 text-center">
          <p className="text-[var(--color-text-secondary)]">No proposals yet</p>
        </div>
      ) : (
        <div className="space-y-4">
          {proposals.map((p) => {
            const totalVotes = p._count?.ballots || 0;
            const myVote = p.ballots?.[0]?.optionId;
            return (
              <div
                key={p.id}
                className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <span className="text-xs font-medium text-[var(--color-primary)]">
                      {CATEGORIES.find((c) => c.value === p.category)?.label ||
                        p.category}
                    </span>
                    <h3 className="text-lg font-semibold text-[var(--color-text-primary)] mt-1">
                      {p.title}
                    </h3>
                    {p.description && (
                      <p className="text-sm text-[var(--color-text-secondary)] mt-1">
                        {p.description}
                      </p>
                    )}
                    <p className="text-xs text-[var(--color-text-tertiary)] mt-2">
                      {p.status} · {totalVotes} vote{totalVotes !== 1 ? "s" : ""} ·{" "}
                      {p.isAnonymous ? "Anonymous" : "Public"} · Created{" "}
                      {format(new Date(p.createdAt), "MMM d")}
                    </p>
                  </div>
                </div>

                <div className="mt-4 space-y-2">
                  {p.options?.map((opt: any) => {
                    const count = opt._count?.ballots || 0;
                    const pct = totalVotes ? Math.round((count / totalVotes) * 100) : 0;
                    const isMine = myVote === opt.id;
                    return (
                      <button
                        key={opt.id}
                        disabled={p.status !== "OPEN" || casting === p.id}
                        onClick={() => castVote(p.id, opt.id)}
                        className={`w-full text-left p-3 rounded-lg border transition-colors relative overflow-hidden ${
                          isMine
                            ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)]"
                            : "border-[var(--color-border)] hover:bg-[var(--color-surface-2)]"
                        }`}
                      >
                        <div
                          className="absolute inset-y-0 left-0 bg-[var(--color-primary)]/10"
                          style={{ width: `${pct}%` }}
                        />
                        <div className="relative flex items-center justify-between">
                          <span className="text-sm font-medium text-[var(--color-text-primary)]">
                            {opt.label}
                            {isMine && (
                              <span className="ml-2 text-xs text-[var(--color-primary)]">
                                Your vote
                              </span>
                            )}
                          </span>
                          <span className="text-xs text-[var(--color-text-tertiary)]">
                            {count} · {pct}%
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
