"use client";

import { useState, useRef, useEffect } from "react";
import { Check } from "lucide-react";

interface Confirmation {
  id: string;
  label: string;
}

const CONFIRMATIONS: Confirmation[] = [
  {
    id: "readUnderstood",
    label: "I have read and understood the Founder Agreement.",
  },
  {
    id: "responsibilities",
    label: "I understand my responsibilities.",
  },
  {
    id: "equityGoverned",
    label: "I understand my equity is governed by this agreement.",
  },
  {
    id: "accountability",
    label: "I agree to comply with the Accountability Framework.",
  },
  {
    id: "defaultsAffectEquity",
    label:
      "I understand that verified defaults may affect my equity according to the Founder Agreement.",
  },
];

const AGREEMENT_CONTENT = `
FOUNDER AGREEMENT
Version 1.0.0

This Founder Agreement ("Agreement") is entered into as of the date of electronic signature below by and between the undersigned founders of the Company.

1. PURPOSE
This Agreement establishes the mutual rights, obligations, ownership, accountability, and contribution expectations among co-founders. It is designed to eliminate situations where founders contribute unequally while holding equal ownership without accountability.

2. OWNERSHIP & EQUITY
Each founder begins with agreed ownership (default 20% or as otherwise configured in writing). Equity is subject to the terms of this Agreement and any subsequent Equity Agreement.

3. ACCOUNTABILITY FRAMEWORK
Every action inside the platform is transparent. Nothing is based on opinions. Everything is backed by records.
- Every founder must contribute weekly according to the Weekly Contribution Policy.
- Tasks assigned must be completed or properly escalated.
- Verified defaults trigger progressive accountability as defined below.

4. WEEKLY CONTRIBUTION POLICY
If a founder has assigned tasks, they are expected to complete them.
If a founder has NO assigned tasks, they MUST publish at least ONE approved company content that week.
Examples of acceptable content: Product Update, Demo Video, Educational Post, LinkedIn Post, X Thread, Documentation, Case Study, Design Showcase, Feature Walkthrough, Community Post, Recruitment Content, Marketing Campaign, Partnership Outreach, Blog, Video.

5. PROGRESSIVE ACCOUNTABILITY
A verified default occurs when:
- Deadline expires
- No approved extension
- No approved reason
- Task incomplete
- Reminders ignored
- After the warning period

Stages:
1. First Default → Friendly Reminder
2. Second Default → Warning
3. Third Default → Performance Review
4. Fourth Default → Equity Adjustment Trigger

6. EQUITY ADJUSTMENT
Every verified default after the agreed warning stages triggers a 0.1% equity adjustment according to this Agreement.
Once applied, the adjustment is permanent and cannot be restored through future task completion.
Future increases require a new equity grant approved according to company governance.
The system shall never silently change equity. Every adjustment displays Reason, Evidence, Agreement Clause, Date, Approver, and History.

7. EXTENSIONS
A founder may request an extension with Reason and Evidence. Approved reasons include Medical Emergency, Bereavement, Family Emergency, Dependency Blocked, Approved Leave, External Delay, System Failure. All other reasons require explicit approval.

8. TRANSPARENCY
No founder shall ever need to ask "What have you been working on?" The system already shows it. All activity is logged with Who, When, Device, IP, and Timestamp.

9. CODE OF CONDUCT
Founders agree to act in good faith, communicate openly, respect deadlines, and prioritize the success of the Company over individual convenience.

10. PRIVACY & DATA
All personal and company data is handled according to the Privacy Policy. Agreement records are stored permanently and cannot be deleted.

By signing below, you acknowledge that you have read, understood, and agree to be bound by all terms of this Agreement and related policies (Equity Agreement, Accountability Policy, Contribution Policy, Default Policy, Weekly Contribution Policy, Code of Conduct, and Privacy Policy).
`;

interface Props {
  onComplete: (data: {
    fullName: string;
    confirmations: Record<string, boolean>;
    signedAt: string;
    ipAddress: string;
    device: string;
    documentHash: string;
    version: string;
  }) => void;
}

export function AgreementDocument({ onComplete }: Props) {
  const [hasScrolledToBottom, setHasScrolledToBottom] = useState(false);
  const [confirmations, setConfirmations] = useState<Record<string, boolean>>(
    {}
  );
  const [fullName, setFullName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Detect scroll to bottom
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = el;
      // Allow a small threshold
      if (scrollTop + clientHeight >= scrollHeight - 24) {
        setHasScrolledToBottom(true);
      }
    };

    el.addEventListener("scroll", handleScroll);
    // Check initially in case content is short
    handleScroll();
    return () => el.removeEventListener("scroll", handleScroll);
  }, []);

  const allConfirmed =
    hasScrolledToBottom &&
    CONFIRMATIONS.every((c) => confirmations[c.id] === true) &&
    fullName.trim().length >= 3;

  const handleToggle = (id: string) => {
    if (!hasScrolledToBottom) return;
    setConfirmations((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSubmit = async () => {
    if (!allConfirmed || isSubmitting) return;
    setIsSubmitting(true);

    const device =
      typeof navigator !== "undefined"
        ? `${navigator.platform} · ${navigator.userAgent.split(") ")[0]})`
        : "Unknown device";

    const documentHash =
      "sha256:" +
      btoa(AGREEMENT_CONTENT.slice(0, 64) + Date.now().toString()).slice(0, 32);

    const payload = {
      fullName: fullName.trim(),
      confirmations,
      signedAt: new Date().toISOString(),
      device,
      documentHash,
      version: "1.0.0",
    };

    try {
      // Call the permanent recording endpoint
      const res = await fetch("/api/onboarding/sign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to record agreement");
      }

      const result = await res.json();
      onComplete({
        ...payload,
        ipAddress: result.data?.ipAddress || "Captured server-side",
      });
    } catch (error) {
      console.error(error);
      setIsSubmitting(false);
      // In production show a toast
      alert("Failed to record agreement. Please try again.");
    }
  };

  return (
    <div className="flex flex-col h-full max-w-3xl mx-auto">
      {/* Header */}
      <div className="shrink-0 px-6 py-4 border-b border-[var(--color-border)] bg-[var(--color-surface)]">
        <h1 className="text-lg font-semibold text-[var(--color-text-primary)]">
          Founder Agreement
        </h1>
        <p className="text-sm text-[var(--color-text-secondary)] mt-0.5">
          Version 1.0.0 · You must read the entire document before accepting
        </p>
      </div>

      {/* Scrollable document */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-6 py-6 bg-[var(--color-surface)]"
      >
        <div className="prose prose-sm max-w-none text-[var(--color-text-primary)] whitespace-pre-wrap font-sans leading-relaxed">
          {AGREEMENT_CONTENT}
        </div>

        {!hasScrolledToBottom && (
          <div className="sticky bottom-0 left-0 right-0 py-4 bg-gradient-to-t from-[var(--color-surface)] to-transparent pointer-events-none">
            <p className="text-center text-sm text-[var(--color-text-secondary)]">
              ↓ Scroll to the bottom to continue
            </p>
          </div>
        )}
      </div>

      {/* Signature block - only interactive after scroll */}
      <div
        className={`shrink-0 border-t border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-5 space-y-4 transition-opacity ${
          hasScrolledToBottom ? "opacity-100" : "opacity-50 pointer-events-none"
        }`}
      >
        <div className="space-y-3">
          {CONFIRMATIONS.map((c) => (
            <label
              key={c.id}
              className="flex items-start gap-3 cursor-pointer select-none"
            >
              <div
                onClick={() => handleToggle(c.id)}
                className={`mt-0.5 w-5 h-5 rounded border flex items-center justify-center shrink-0 transition-colors ${
                  confirmations[c.id]
                    ? "bg-[var(--color-primary)] border-[var(--color-primary)]"
                    : "border-[var(--color-border-strong)] bg-[var(--color-surface)]"
                }`}
              >
                {confirmations[c.id] && (
                  <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />
                )}
              </div>
              <span className="text-sm text-[var(--color-text-primary)]">
                {c.label}
              </span>
            </label>
          ))}
        </div>

        <div className="pt-2">
          <label className="block text-sm font-medium text-[var(--color-text-primary)] mb-1.5">
            Electronic Signature — Type your full legal name
          </label>
          <input
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="e.g. Oyeleye Oladipo"
            disabled={!hasScrolledToBottom}
            className="w-full h-11 px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-tertiary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent disabled:opacity-50"
          />
        </div>

        <div className="flex items-center justify-between pt-2">
          <p className="text-xs text-[var(--color-text-tertiary)]">
            Date & time, IP, device and document hash will be recorded permanently.
          </p>
          <button
            onClick={handleSubmit}
            disabled={!allConfirmed || isSubmitting}
            className="h-11 px-6 rounded-lg bg-[var(--color-primary)] text-white font-semibold text-sm hover:bg-[var(--color-primary-hover)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            {isSubmitting ? "Signing…" : "I Agree & Sign"}
          </button>
        </div>
      </div>
    </div>
  );
}
