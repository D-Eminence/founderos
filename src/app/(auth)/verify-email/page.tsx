"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { BackLink } from "@/components/navigation/BackLink";

export default function VerifyEmailPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setEmail(new URLSearchParams(window.location.search).get("email") || "");
  }, []);

  const verify = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    const response = await fetch("/api/auth/otp/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, code }),
    });
    const data = await response.json();
    setLoading(false);
    if (!response.ok) return setError(data.error || "Verification failed");
    router.push("/login?verified=1");
  };

  const resend = async () => {
    setLoading(true);
    setError("");
    setMessage("");
    const response = await fetch("/api/auth/otp/request", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = await response.json();
    setLoading(false);
    if (!response.ok) return setError(data.error || "Unable to resend code");
    setMessage("A new code has been sent.");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--color-background)] px-6">
      <div className="w-full max-w-md">
        <BackLink href="/login" label="Back to sign in" className="mb-4" />
        <div className="mb-8 text-center">
          <Link href="/" className="text-2xl font-bold">FounderOS</Link>
          <p className="mt-2 text-[var(--color-text-secondary)]">Verify your email address</p>
        </div>
        <form onSubmit={verify} className="space-y-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
          <div><label className="mb-1.5 block text-sm font-medium">Email</label><input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} className="h-11 w-full rounded-lg border border-[var(--color-border)] px-3" /></div>
          <div><label className="mb-1.5 block text-sm font-medium">Six-digit code</label><input inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, ""))} className="h-12 w-full rounded-lg border border-[var(--color-border)] px-3 text-center text-xl font-bold tracking-[0.5em]" /></div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          {message && <p className="text-sm text-emerald-700">{message}</p>}
          <button disabled={loading} className="h-11 w-full rounded-lg bg-[var(--color-primary)] font-semibold text-white disabled:opacity-50">{loading ? "Checking…" : "Verify email"}</button>
          <button type="button" onClick={resend} disabled={loading || !email} className="w-full text-sm font-medium text-[var(--color-primary)]">Resend code</button>
        </form>
      </div>
    </div>
  );
}
