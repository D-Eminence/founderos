"use client";

import { useEffect } from "react";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error("FounderOS page error", error); }, [error]);
  return <main className="flex min-h-[70vh] items-center justify-center px-5"><div className="max-w-md rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 text-center"><h1 className="text-xl font-bold">This page could not load</h1><p className="mt-2 text-sm text-[var(--color-text-secondary)]">Your session and data are safe. Retry the request, or return to the dashboard.</p><div className="mt-5 flex justify-center gap-3"><button onClick={reset} className="rounded-lg bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-white">Try again</button><a href="/dashboard" className="rounded-lg border border-[var(--color-border)] px-4 py-2 text-sm font-semibold">Dashboard</a></div></div></main>;
}
