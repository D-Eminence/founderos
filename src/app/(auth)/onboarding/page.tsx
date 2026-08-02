"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { MultiDocumentOnboarding } from "@/components/onboarding/MultiDocumentOnboarding";
import { CheckCircle2 } from "lucide-react";
import { TOTAL_DOCUMENTS } from "@/lib/agreements";

type Step = "documents" | "success";

export default function OnboardingPage() {
  const router = useRouter();
  const { update } = useSession();
  const [step, setStep] = useState<Step>("documents");
  const [signedCount, setSignedCount] = useState(0);

  const handleAllComplete = async (signedDocs: any[]) => {
    setSignedCount(signedDocs.length);
    setStep("success");

    // Force JWT to pick up hasCompletedOnboarding = true
    try {
      await update({ hasCompletedOnboarding: true });
    } catch (e) {
      console.error("Session update failed", e);
    }
  };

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

  return (
    <div className="h-screen flex flex-col bg-[var(--color-background)]">
      <div className="flex-1 overflow-hidden">
        <MultiDocumentOnboarding onAllComplete={handleAllComplete} />
      </div>
    </div>
  );
}
