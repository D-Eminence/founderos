"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { MultiDocumentOnboarding } from "@/components/onboarding/MultiDocumentOnboarding";
import { CheckCircle2 } from "lucide-react";
import { TOTAL_DOCUMENTS } from "@/lib/agreements";

type Step = "documents" | "profile" | "success";

export default function OnboardingPage() {
  const router = useRouter();
  const { update } = useSession();
  const [step, setStep] = useState<Step>("documents");
  const [signedCount, setSignedCount] = useState(0);
  const [profile, setProfile] = useState({ role: "", responsibilities: "", availability: "", transparencyConfirmed: false, taskProcessConfirmed: false, weeklyPolicyConfirmed: false, defaultProcessConfirmed: false });
  const [photo, setPhoto] = useState<File | null>(null); const [error, setError] = useState(""); const [saving, setSaving] = useState(false);

  const handleAllComplete = async (signedDocs: any[]) => {
    setSignedCount(signedDocs.length);
    setStep("profile");
  };

  const completeProfile = async (event: React.FormEvent) => { event.preventDefault(); if (!photo) return setError("Upload a profile photo."); setSaving(true); setError(""); try { const upload = new FormData(); upload.append("file", photo); const uploadResponse = await fetch("/api/upload", { method: "POST", body: upload }); const uploaded = await uploadResponse.json(); if (!uploadResponse.ok) throw new Error(uploaded.error || "Photo upload failed"); const response = await fetch("/api/onboarding/profile", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...profile, photoUrl: uploaded.url, notificationPreferences: { email: true, inApp: true, deadlineReminders: true, weeklyReminders: true } }) }); const body = await response.json(); if (!response.ok) throw new Error(body.error || "Unable to complete onboarding"); await update({ hasCompletedOnboarding: true }); setStep("success"); } catch (reason) { setError(reason instanceof Error ? reason.message : "Unable to complete onboarding"); } finally { setSaving(false); } };

  const goToDashboard = () => {
    router.push("/dashboard");
    router.refresh();
  };

  if (step === "success") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--color-background)] px-6">
        <div className="max-w-md w-full text-center space-y-6">
          <div className="mx-auto w-16 h-16 rounded-full bg-[var(--color-primary-soft)] flex items-center justify-center">
            <CheckCircle2 className="w-8 h-8 text-[var(--color-primary)]" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[var(--color-text-primary)]">
              Onboarding Complete
            </h1>
            <p className="mt-2 text-[var(--color-text-secondary)]">
              You have signed all {signedCount || TOTAL_DOCUMENTS} required documents.
              Your agreements are permanently recorded.
            </p>
          </div>

          <div className="text-left p-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] space-y-1 text-sm">
            <p className="font-medium text-[var(--color-text-primary)] mb-2">
              Documents signed
            </p>
            {[
              "Founder Agreement",
              "Equity Agreement",
              "Accountability Policy",
              "Contribution Policy",
              "Default Policy",
              "Weekly Contribution Policy",
              "Code of Conduct",
              "Privacy Policy",
            ].map((title) => (
              <div key={title} className="flex items-center gap-2 text-[var(--color-text-secondary)]">
                <CheckCircle2 className="w-3.5 h-3.5 text-[var(--color-primary)] shrink-0" />
                {title}
              </div>
            ))}
          </div>

          <button
            onClick={goToDashboard}
            className="w-full h-11 rounded-lg bg-[var(--color-primary)] text-white font-semibold text-sm hover:bg-[var(--color-primary-hover)] transition-colors"
          >
            Enter FounderOS
          </button>

          <p className="text-xs text-[var(--color-text-tertiary)]">
            These records cannot be deleted. They are the permanent proof of your agreements.
          </p>
        </div>
      </div>
    );
  }

  if (step === "profile") return <div className="min-h-screen bg-[var(--color-background)] px-5 py-10"><form onSubmit={completeProfile} className="mx-auto max-w-2xl space-y-5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6"><div><p className="text-sm font-medium text-[var(--color-primary)]">Final onboarding step</p><h1 className="text-2xl font-bold">Confirm your founder profile</h1><p className="mt-1 text-sm text-[var(--color-text-secondary)]">Review your operating responsibilities and notification defaults before entering the shared workspace.</p></div><label className="block text-sm font-medium">Profile photo<input type="file" accept="image/png,image/jpeg,image/webp" required onChange={(event) => setPhoto(event.target.files?.[0] || null)} className="mt-1 block w-full rounded-lg border p-2"/></label><div className="grid gap-4 sm:grid-cols-2"><label className="text-sm font-medium">Confirmed role<input required value={profile.role} onChange={(event) => setProfile({ ...profile, role: event.target.value })} className="mt-1 h-11 w-full rounded-lg border px-3"/></label><label className="text-sm font-medium">Availability<input required value={profile.availability} onChange={(event) => setProfile({ ...profile, availability: event.target.value })} placeholder="e.g. Mon–Fri, 9am–6pm WAT" className="mt-1 h-11 w-full rounded-lg border px-3"/></label></div><label className="block text-sm font-medium">Areas of responsibility<textarea required value={profile.responsibilities} onChange={(event) => setProfile({ ...profile, responsibilities: event.target.value })} rows={3} className="mt-1 w-full rounded-lg border p-3"/></label><div className="rounded-lg bg-[var(--color-surface-2)] p-4"><p className="mb-3 text-sm font-semibold">Final confirmations</p>{[["transparencyConfirmed","I understand operational contribution is visible to all founders."],["taskProcessConfirmed","I understand task assignment, evidence, and reviewer approval."],["weeklyPolicyConfirmed","I understand the weekly content requirement."],["defaultProcessConfirmed","I understand overdue, extension, default review, and equity governance."]].map(([key,label]) => <label key={key} className="mb-2 flex gap-2 text-sm"><input type="checkbox" checked={Boolean(profile[key as keyof typeof profile])} onChange={(event) => setProfile({ ...profile, [key]: event.target.checked })}/><span>{label}</span></label>)}</div>{error && <p role="alert" className="text-sm text-red-600">{error}</p>}<button disabled={saving || !profile.transparencyConfirmed || !profile.taskProcessConfirmed || !profile.weeklyPolicyConfirmed || !profile.defaultProcessConfirmed} className="h-11 w-full rounded-lg bg-[var(--color-primary)] font-semibold text-white disabled:opacity-50">{saving ? "Saving..." : "Complete onboarding"}</button></form></div>;

  return (
    <div className="h-screen flex flex-col bg-[var(--color-background)]">
      <div className="flex-1 overflow-hidden">
        <MultiDocumentOnboarding onAllComplete={handleAllComplete} />
      </div>
    </div>
  );
}
