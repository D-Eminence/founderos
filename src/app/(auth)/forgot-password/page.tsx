"use client";

import { useState } from "react";
import Link from "next/link";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/auth/password-reset/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await response.json();
      if (!response.ok) setError(data.error || "Unable to request a reset link.");
      else setMessage(data.message);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--color-background)] px-6">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <Link href="/" className="text-2xl font-bold text-[var(--color-text-primary)]">FounderOS</Link>
          <h1 className="mt-6 text-xl font-semibold">Forgot your password?</h1>
          <p className="mt-2 text-sm text-[var(--color-text-secondary)]">Enter your email and we&apos;ll send you a secure reset link.</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-sm">
          <div>
            <label htmlFor="email" className="mb-1.5 block text-sm font-medium">Email</label>
            <input id="email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@company.com" className="h-11 w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]" />
          </div>
          {error && <p role="alert" className="text-sm text-[var(--color-danger)]">{error}</p>}
          {message && <p role="status" className="text-sm text-emerald-700">{message}</p>}
          <button type="submit" disabled={loading} className="h-11 w-full rounded-lg bg-[var(--color-primary)] text-sm font-semibold text-white disabled:opacity-50">{loading ? "Sending..." : "Send reset link"}</button>
          <Link href="/login" className="block text-center text-sm font-medium text-[var(--color-primary)] hover:underline">Back to sign in</Link>
        </form>
      </div>
    </div>
  );
}
