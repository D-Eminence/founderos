import Link from "next/link";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 bg-[var(--color-background)]">
      <div className="max-w-2xl text-center space-y-8">
        <div className="space-y-3">
          <h1 className="text-5xl font-bold tracking-tight text-[var(--color-text-primary)]">
            FounderOS
          </h1>
          <p className="text-lg text-[var(--color-text-secondary)]">
            The operating system for startup founders
          </p>
        </div>

        <p className="text-[var(--color-text-secondary)] leading-relaxed max-w-lg mx-auto">
          Create complete transparency, accountability, governance and
          performance tracking among co-founders. Ownership meets
          responsibility — backed by data, not opinions.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-4">
          <Link
            href="/login"
            className="inline-flex items-center justify-center h-11 px-6 rounded-lg bg-[var(--color-primary)] text-white font-semibold text-sm hover:bg-[var(--color-primary-hover)] transition-colors"
          >
            Go to Dashboard
          </Link>
          <Link
            href="/login?callbackUrl=/onboarding"
            className="inline-flex items-center justify-center h-11 px-6 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-primary)] font-medium text-sm hover:bg-[var(--color-surface-2)] transition-colors"
          >
            Start Onboarding
          </Link>
        </div>

        <div className="pt-12 grid grid-cols-1 sm:grid-cols-3 gap-6 text-left">
          {[
            {
              title: "Transparent",
              desc: "Every action is recorded. No one ever needs to ask “What have you been working on?”",
            },
            {
              title: "Accountable",
              desc: "Verified defaults trigger progressive consequences — up to equity adjustment.",
            },
            {
              title: "Measurable",
              desc: "Contribution scores, weekly trackers and equity history are always visible.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="p-5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]"
            >
              <h3 className="font-semibold text-[var(--color-text-primary)] mb-1">
                {item.title}
              </h3>
              <p className="text-sm text-[var(--color-text-secondary)]">
                {item.desc}
              </p>
            </div>
          ))}
        </div>

        <p className="text-xs text-[var(--color-text-tertiary)] pt-8">
          Phase 0 Foundation · Design System applied · Next.js + TypeScript
        </p>
      </div>
    </div>
  );
}
