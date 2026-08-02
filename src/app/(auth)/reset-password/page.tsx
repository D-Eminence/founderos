"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { BackLink } from "@/components/navigation/BackLink";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [token, setToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setToken(new URLSearchParams(window.location.search).get("token") || "");
  }, []);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    if (!token) return setError("This reset link is missing its security token.");
    if (password !== confirmPassword) return setError("Passwords do not match.");
    if (password.length < 8) return setError("Password must be at least 8 characters.");

    setLoading(true);
    try {
      const response = await fetch("/api/auth/password-reset/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await response.json();
      if (!response.ok) setError(data.error || "Unable to reset password.");
      else router.replace("/login?reset=1");
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--color-background)] px-6">
      <div className="w-full max-w-md">
        <BackLink href="/login" label="Back to sign in" className="mb-4" />
        <div className="mb-8 text-center">
          <Link href="/" className="text-2xl font-bold text-[var(--color-text-primary)]">FounderOS</Link>
          <h1 className="mt-6 text-xl font-semibold">Choose a new password</h1>
          <p className="mt-2 text-sm text-[var(--color-text-secondary)]">Your new password must contain at least 8 characters.</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-sm">
          <div><label htmlFor="password" className="mb-1.5 block text-sm font-medium">New password</label><input id="password" type="password" autoComplete="new-password" minLength={8} maxLength={128} required value={password} onChange={(event) => setPassword(event.target.value)} className="h-11 w-full rounded-lg border border-[var(--color-border)] px-3 focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]" /></div>
          <div><label htmlFor="confirm-password" className="mb-1.5 block text-sm font-medium">Confirm new password</label><input id="confirm-password" type="password" autoComplete="new-password" minLength={8} maxLength={128} required value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} className="h-11 w-full rounded-lg border border-[var(--color-border)] px-3 focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]" /></div>
          {error && <p role="alert" className="text-sm text-[var(--color-danger)]">{error}</p>}
          <button type="submit" disabled={loading || !token} className="h-11 w-full rounded-lg bg-[var(--color-primary)] text-sm font-semibold text-white disabled:opacity-50">{loading ? "Updating..." : "Reset password"}</button>
          {!token && <Link href="/forgot-password" className="block text-center text-sm font-medium text-[var(--color-primary)] hover:underline">Request a new link</Link>}
        </form>
      </div>
    </div>
  );
}
