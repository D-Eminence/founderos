"use client";

import { useEffect, useState } from "react";
import { format } from "date-fns";
import { Plus, X } from "lucide-react";

export default function BoardPage() {
  const [members, setMembers] = useState<any[]>([]);
  const [meetings, setMeetings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showMember, setShowMember] = useState(false);
  const [showMeeting, setShowMeeting] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [monthlyLoading, setMonthlyLoading] = useState(false);
  const [memberForm, setMemberForm] = useState({ name: "", email: "", role: "DIRECTOR", independent: false });
  const [meetingForm, setMeetingForm] = useState({ title: "", scheduledAt: "", location: "", agenda: "" });

  const load = async () => {
    setLoading(true);
    const res = await fetch("/api/board");
    const data = await res.json();
    setMembers(data.members || []);
    setMeetings(data.meetings || []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const addMember = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch("/api/board", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "member", ...memberForm }),
    });
    setShowMember(false);
    setMemberForm({ name: "", email: "", role: "DIRECTOR", independent: false });
    await load();
  };

  const addMeeting = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch("/api/board", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "meeting",
        ...meetingForm,
        scheduledAt: new Date(meetingForm.scheduledAt).toISOString(),
      }),
    });
    setShowMeeting(false);
    setMeetingForm({ title: "", scheduledAt: "", location: "", agenda: "" });
    await load();
  };


  const exportPack = async () => {
    setExporting(true);
    try {
      const res = await fetch("/api/board/pack");
      if (!res.ok) {
        alert("Failed to generate board pack");
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = res.headers.get("Content-Disposition")?.match(/filename="(.+)"/)?.[1] || "board-pack.pdf";
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setExporting(false);
    }
  };


  const downloadMonthly = async () => {
    setMonthlyLoading(true);
    try {
      const res = await fetch("/api/reports/monthly");
      if (!res.ok) { alert("Failed to generate monthly report"); return; }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = res.headers.get("Content-Disposition")?.match(/filename="(.+)"/)?.[1] || "monthly-report.pdf";
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setMonthlyLoading(false);
    }
  };

  const emailMonthly = async () => {
    setMonthlyLoading(true);
    try {
      const res = await fetch("/api/reports/monthly?send=1");
      const data = await res.json();
      alert(data.message || (data.success ? "Sent" : "Failed"));
    } finally {
      setMonthlyLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-text-primary)]">Board</h1>
          <p className="text-sm text-[var(--color-text-secondary)] mt-1">Directors, observers, and board meetings.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={downloadMonthly}
            disabled={monthlyLoading}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] text-sm font-medium text-[var(--color-text-primary)] hover:bg-[var(--color-surface-2)] disabled:opacity-50"
          >
            {monthlyLoading ? "Working…" : "Download monthly report"}
          </button>
          <button
            onClick={emailMonthly}
            disabled={monthlyLoading}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] text-sm font-medium text-[var(--color-text-primary)] hover:bg-[var(--color-surface-2)] disabled:opacity-50"
          >
            Email monthly report
          </button>
          <button
            onClick={exportPack}
            disabled={exporting}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-lg bg-[var(--color-primary)] text-white text-sm font-semibold hover:bg-[var(--color-primary-hover)] disabled:opacity-50"
          >
            {exporting ? "Generating…" : "Export board pack (PDF)"}
          </button>
        </div>
      </div>

      {/* Members */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-[var(--color-text-primary)]">Members</h2>
          <button onClick={() => setShowMember(true)} className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--color-primary)]">
            <Plus className="w-4 h-4" /> Add member
          </button>
        </div>
        {loading ? (
          <p className="text-sm text-[var(--color-text-tertiary)]">Loading…</p>
        ) : members.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[var(--color-border)] py-10 text-center text-sm text-[var(--color-text-secondary)]">No board members yet</div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {members.map((m) => (
              <div key={m.id} className="p-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">
                <p className="font-medium text-[var(--color-text-primary)]">{m.name}</p>
                <p className="text-xs text-[var(--color-text-tertiary)] mt-0.5">{m.role}{m.independent ? " · Independent" : ""}</p>
                {m.email && <p className="text-xs text-[var(--color-text-secondary)] mt-1">{m.email}</p>}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Meetings */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-[var(--color-text-primary)]">Meetings</h2>
          <button onClick={() => setShowMeeting(true)} className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--color-primary)]">
            <Plus className="w-4 h-4" /> Schedule meeting
          </button>
        </div>
        {meetings.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[var(--color-border)] py-10 text-center text-sm text-[var(--color-text-secondary)]">No meetings scheduled</div>
        ) : (
          <div className="space-y-3">
            {meetings.map((m) => (
              <div key={m.id} className="p-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-medium text-[var(--color-text-primary)]">{m.title}</p>
                    <p className="text-xs text-[var(--color-text-tertiary)] mt-1">
                      {format(new Date(m.scheduledAt), "MMM d, yyyy · HH:mm")}
                      {m.location ? ` · ${m.location}` : ""}
                    </p>
                  </div>
                  <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-[var(--color-surface-2)] text-[var(--color-text-secondary)]">{m.status}</span>
                </div>
                {m.agenda && <p className="mt-2 text-sm text-[var(--color-text-secondary)] line-clamp-2">{m.agenda}</p>}
              </div>
            ))}
          </div>
        )}
      </div>

      {showMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="w-full max-w-md rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
            <div className="flex justify-between mb-4">
              <h2 className="font-semibold text-lg">Add board member</h2>
              <button onClick={() => setShowMember(false)}><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={addMember} className="space-y-3">
              <input required placeholder="Name" value={memberForm.name} onChange={(e) => setMemberForm({ ...memberForm, name: e.target.value })} className="w-full h-10 px-3 rounded-lg border border-[var(--color-border)]" />
              <input type="email" placeholder="Email" value={memberForm.email} onChange={(e) => setMemberForm({ ...memberForm, email: e.target.value })} className="w-full h-10 px-3 rounded-lg border border-[var(--color-border)]" />
              <select value={memberForm.role} onChange={(e) => setMemberForm({ ...memberForm, role: e.target.value })} className="w-full h-10 px-3 rounded-lg border border-[var(--color-border)]">
                <option value="DIRECTOR">Director</option>
                <option value="CHAIR">Chair</option>
                <option value="OBSERVER">Observer</option>
              </select>
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={memberForm.independent} onChange={(e) => setMemberForm({ ...memberForm, independent: e.target.checked })} />
                Independent director
              </label>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setShowMember(false)} className="h-10 px-4 rounded-lg border border-[var(--color-border)] text-sm">Cancel</button>
                <button type="submit" className="h-10 px-5 rounded-lg bg-[var(--color-primary)] text-white text-sm font-semibold">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showMeeting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="w-full max-w-md rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
            <div className="flex justify-between mb-4">
              <h2 className="font-semibold text-lg">Schedule board meeting</h2>
              <button onClick={() => setShowMeeting(false)}><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={addMeeting} className="space-y-3">
              <input required placeholder="Title" value={meetingForm.title} onChange={(e) => setMeetingForm({ ...meetingForm, title: e.target.value })} className="w-full h-10 px-3 rounded-lg border border-[var(--color-border)]" />
              <input required type="datetime-local" value={meetingForm.scheduledAt} onChange={(e) => setMeetingForm({ ...meetingForm, scheduledAt: e.target.value })} className="w-full h-10 px-3 rounded-lg border border-[var(--color-border)]" />
              <input placeholder="Location / link" value={meetingForm.location} onChange={(e) => setMeetingForm({ ...meetingForm, location: e.target.value })} className="w-full h-10 px-3 rounded-lg border border-[var(--color-border)]" />
              <textarea placeholder="Agenda" rows={3} value={meetingForm.agenda} onChange={(e) => setMeetingForm({ ...meetingForm, agenda: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-[var(--color-border)] resize-none" />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setShowMeeting(false)} className="h-10 px-4 rounded-lg border border-[var(--color-border)] text-sm">Cancel</button>
                <button type="submit" className="h-10 px-5 rounded-lg bg-[var(--color-primary)] text-white text-sm font-semibold">Schedule</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
