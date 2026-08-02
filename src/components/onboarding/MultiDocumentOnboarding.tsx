"use client";

import { useState, useRef, useEffect } from "react";
import { Check, ChevronRight } from "lucide-react";
import {
  ONBOARDING_DOCUMENTS,
  TOTAL_DOCUMENTS,
  type AgreementDoc,
  type AgreementType,
} from "@/lib/agreements";

interface SignedDoc {
  type: AgreementType;
  fullName: string;
  confirmations: Record<string, boolean>;
  documentHash: string;
  version: string;
  signedAt: string;
}

interface Props {
  onAllComplete: (signedDocs: SignedDoc[]) => void;
}

export function MultiDocumentOnboarding({ onAllComplete }: Props) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [signedDocs, setSignedDocs] = useState<SignedDoc[]>([]);
  const [hasScrolledToBottom, setHasScrolledToBottom] = useState(false);
  const [confirmations, setConfirmations] = useState<Record<string, boolean>>({});
  const [fullName, setFullName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const currentDoc = ONBOARDING_DOCUMENTS[currentIndex];
  const progress = ((currentIndex + (signedDocs.length > currentIndex ? 1 : 0)) / TOTAL_DOCUMENTS) * 100;

  // Reset scroll state when document changes
  useEffect(() => {
    setHasScrolledToBottom(false);
    setConfirmations({});
    // Keep the name if already entered
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [currentIndex]);

  // Detect scroll to bottom
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = el;
      if (scrollTop + clientHeight >= scrollHeight - 30) {
        setHasScrolledToBottom(true);
      }
    };

    el.addEventListener("scroll", handleScroll);
    handleScroll();
    return () => el.removeEventListener("scroll", handleScroll);
  }, [currentIndex]);

  const allConfirmed =
    hasScrolledToBottom &&
    currentDoc.confirmations.every((c) => confirmations[c.id] === true) &&
    fullName.trim().length >= 3;

  const handleToggle = (id: string) => {
    if (!hasScrolledToBottom) return;
    setConfirmations((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSignCurrent = async () => {
    if (!allConfirmed || isSubmitting) return;
    setIsSubmitting(true);

    const documentHash =
      "sha256:" +
      btoa(currentDoc.content.slice(0, 80) + Date.now().toString()).slice(0, 32);

    const signed: SignedDoc = {
      type: currentDoc.type,
      fullName: fullName.trim(),
      confirmations,
      documentHash,
      version: currentDoc.version,
      signedAt: new Date().toISOString(),
    };

    // Persist this document
    try {
      const res = await fetch("/api/onboarding/sign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...signed,
          agreementType: currentDoc.type,
          isLastDocument: currentIndex === TOTAL_DOCUMENTS - 1,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to record agreement");
      }

      const newSigned = [...signedDocs, signed];
      setSignedDocs(newSigned);

      if (currentIndex < TOTAL_DOCUMENTS - 1) {
        // Move to next document
        setCurrentIndex((i) => i + 1);
        setIsSubmitting(false);
      } else {
        // All done
        onAllComplete(newSigned);
      }
    } catch (error) {
      console.error(error);
      setIsSubmitting(false);
      alert("Failed to record this agreement. Please try again.");
    }
  };

  return (
    <div className="flex flex-col h-full max-w-3xl mx-auto">
      {/* Progress header */}
      <div className="shrink-0 px-6 py-4 border-b border-[var(--color-border)] bg-[var(--color-surface)]">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h1 className="text-lg font-semibold text-[var(--color-text-primary)]">
              {currentDoc.title}
            </h1>
            <p className="text-sm text-[var(--color-text-secondary)] mt-0.5">
              Document {currentIndex + 1} of {TOTAL_DOCUMENTS} · Version {currentDoc.version}
            </p>
          </div>
          <span className="text-sm font-medium text-[var(--color-primary)]">
            {Math.round(progress)}%
          </span>
        </div>

        {/* Progress bar */}
        <div className="h-1.5 bg-[var(--color-border)] rounded-full overflow-hidden">
          <div
            className="h-full bg-[var(--color-primary)] transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Step indicators */}
        <div className="flex gap-1 mt-3 overflow-x-auto pb-1">
          {ONBOARDING_DOCUMENTS.map((doc, i) => (
            <div
              key={doc.type}
              className={`shrink-0 h-1.5 flex-1 rounded-full min-w-[20px] ${
                i < currentIndex
                  ? "bg-[var(--color-primary)]"
                  : i === currentIndex
                  ? "bg-[var(--color-accent)]"
                  : "bg-[var(--color-border)]"
              }`}
              title={doc.title}
            />
          ))}
        </div>
      </div>

      {/* Scrollable document */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-6 py-6 bg-[var(--color-surface)]"
      >
        <div className="prose prose-sm max-w-none text-[var(--color-text-primary)] whitespace-pre-wrap font-sans leading-relaxed">
          {currentDoc.content}
        </div>

        {!hasScrolledToBottom && (
          <div className="sticky bottom-0 left-0 right-0 py-4 bg-gradient-to-t from-[var(--color-surface)] via-[var(--color-surface)] to-transparent pointer-events-none">
            <p className="text-center text-sm text-[var(--color-text-secondary)] font-medium">
              ↓ Scroll to the bottom to continue
            </p>
          </div>
        )}
      </div>

      {/* Signature block */}
      <div
        className={`shrink-0 border-t border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-5 space-y-4 transition-opacity ${
          hasScrolledToBottom ? "opacity-100" : "opacity-50 pointer-events-none"
        }`}
      >
        <div className="space-y-3">
          {currentDoc.confirmations.map((c) => (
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

        <div>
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

        <div className="flex items-center justify-between pt-1">
          <p className="text-xs text-[var(--color-text-tertiary)] max-w-[220px]">
            {currentIndex < TOTAL_DOCUMENTS - 1
              ? `Next: ${ONBOARDING_DOCUMENTS[currentIndex + 1].title}`
              : "This is the final document"}
          </p>
          <button
            onClick={handleSignCurrent}
            disabled={!allConfirmed || isSubmitting}
            className="inline-flex items-center gap-2 h-11 px-5 rounded-lg bg-[var(--color-primary)] text-white font-semibold text-sm hover:bg-[var(--color-primary-hover)] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            {isSubmitting
              ? "Signing…"
              : currentIndex < TOTAL_DOCUMENTS - 1
              ? "Sign & Continue"
              : "Sign & Finish"}
            {!isSubmitting && currentIndex < TOTAL_DOCUMENTS - 1 && (
              <ChevronRight className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
