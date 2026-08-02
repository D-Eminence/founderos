"use client";

import { useEffect, useState } from "react";
import { Plus, X } from "lucide-react";

const TYPES = ["ANGEL", "VC", "STRATEGIC", "ADVISOR"];

export default function InvestorsPage() {
  const [investors, setInvestors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [show, setShow] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", firm: "", type: "ANGEL", notes: "" });

  const load = async () => {
    setLoading(true);
    const res = await fetch("/api/investors");
    const data = await res.json();
    setInvestors(data.investors || []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/investors", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setShow(false);
      setForm({ name: "", email: "", firm: "", type: "ANGEL", notes: "" });
      await load();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-text-primary)]">Investors</h1>
          <p className="text-sm text-[var(--color-text-secondary)] mt-1">
            Track investors and prepare for the investor portal.
          </p>
        </div>
        <button onClick={() => setShow(true)} className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-[var(--color-primary)] text-white text-sm font-semibold">
          <Plus className="w-4 h-4" /> Add investor
        </button>
      </div>

      {show && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="w-full max-w-md rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
            <div className="flex justify-between mb-4">
              <h2 className="font-semibold text-lg">Add investor</h2>
              <button onClick={() => setShow(false)}><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={submit} className="space-y-3">
              <input required placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full h-10 px-3 rounded-lg border border-[var(--color-border)]" />
              <input type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full h-10 px-3 rounded-lg border border-[var(--color-border)]" />
              <input placeholder="Firm" value={form.firm} onChange={(e) => setForm({ ...form, firm: e.target.value })} className="w-full h-10 px-3 rounded-lg border border-[var(--color-border)]" />
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="w-full h-10 px-3 rounded-lg border border-[var(--color-border)]">
                {TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
              <textarea placeholder="Notes" rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-[var(--color-border)] resize-none" />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setShow(false)} className="h-10 px-4 rounded-lg border border-[var(--color-border)] text-sm">Cancel</button>
                <button type="submit" className="h-10 px-5 rounded-lg bg-[var(--color-primary)] text-white text-sm font-semibold">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading ? (
        <p className="text-sm text-[var(--color-text-tertiary)] py-12 text-center">Loading…</p>
      ) : investors.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[var(--color-border)] py-16 text-center text-[var(--color-text-secondary)]">No investors yet</div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {investors.map((inv) => (
            <div key={inv.id} className="p-5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[var(--color-primary)] text-white flex items-center justify-center font-semibold">{inv.name.charAt(0)}</div>
                <div>
                  <p className="font-medium text-[var(--color-text-primary)]">{inv.name}</p>
                  <p className="text-xs text-[var(--color-text-tertiary)]">{inv.firm || inv.type}</p>
                </div>
              </div>
              <div className="mt-3 flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-[var(--color-primary-soft)] text-[var(--color-primary)]">{inv.type}</span>
                {inv.email && <span className="text-xs text-[var(--color-text-secondary)] truncate">{inv.email}</span>}
              </div>
              {inv.notes && <p className="mt-2 text-xs text-[var(--color-text-tertiary)] line-clamp-2">{inv.notes}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
