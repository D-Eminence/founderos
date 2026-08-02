"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { BackLink } from "@/components/navigation/BackLink";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    companyName: "",
    companyStage: "Pre-seed",
    industry: "",
    role: "CEO",
    primaryResponsibility: "",
    founderStatus: "AVAILABLE",
    initialEquity: "20",
    totalFounders: "5",
    country: "Nigeria",
    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || "Africa/Lagos",
    invitationToken: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const invited = Boolean(form.invitationToken);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const invitationToken = params.get("invitation") || "";
    const email = params.get("email") || "";
    if (invitationToken) setForm((current) => ({ ...current, invitationToken, email }));
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (data.requiresVerification) {
        router.push(`/verify-email?email=${encodeURIComponent(form.email)}`);
        return;
      }

      if (!res.ok) {
        setError(data.error || "Registration failed");
        setLoading(false);
        return;
      }

      // Auto sign-in after successful registration
      router.push(`/verify-email?email=${encodeURIComponent(form.email)}`);
      return;

      if (false) {
        // Account created but auto-login failed → send to login
        router.push("/login?registered=1");
        return;
      }

      // Middleware will force /onboarding because hasCompletedOnboarding = false
      router.push("/onboarding");
      router.refresh();
    } catch (err) {
      setError("Something went wrong. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--color-background)] px-6 py-12">
      <div className="w-full max-w-2xl">
        <BackLink
          href={invited ? `/invite/${form.invitationToken}` : "/"}
          label={invited ? "Back to invitation" : "Back to home"}
          className="mb-4"
        />
        <div className="text-center mb-8">
          <Link
            href="/"
            className="text-2xl font-bold text-[var(--color-text-primary)]"
          >
            FounderOS
          </Link>
          <p className="mt-2 text-[var(--color-text-secondary)]">
            Create your founder account
          </p>
        </div>

        <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl p-6 shadow-sm">
          <form onSubmit={handleSubmit} className="space-y-4">
            {invited && <div className="rounded-lg bg-[var(--color-primary-soft)] p-3 text-sm text-[var(--color-primary)]">Create your account with the invited email. Workspace, role, responsibility, and equity come from the invitation.</div>}
            <div>
              <label className="block text-sm font-medium text-[var(--color-text-primary)] mb-1.5">
                Full name
              </label>
              <input
                name="name"
                type="text"
                required
                value={form.name}
                onChange={handleChange}
                placeholder="Oyeleye Oladipo"
                className="w-full h-11 px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-tertiary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[var(--color-text-primary)] mb-1.5">
                Email
              </label>
              <input
                name="email"
                type="email"
                required
                value={form.email}
                onChange={handleChange}
                placeholder="you@company.com"
                className="w-full h-11 px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-tertiary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[var(--color-text-primary)] mb-1.5">
                Password
              </label>
              <input
                name="password"
                type="password"
                required
                value={form.password}
                onChange={handleChange}
                placeholder="Min 8 chars, 1 uppercase, 1 number"
                className="w-full h-11 px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-tertiary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent"
              />
            </div>

            {!invited && <>
            <div>
              <label className="block text-sm font-medium text-[var(--color-text-primary)] mb-1.5">
                Company name
              </label>
              <input
                name="companyName"
                type="text"
                required
                value={form.companyName}
                onChange={handleChange}
                placeholder="Acme Labs"
                className="w-full h-11 px-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-tertiary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div><label className="mb-1.5 block text-sm font-medium">Company stage</label><select name="companyStage" value={form.companyStage} onChange={handleChange} className="h-11 w-full rounded-lg border border-[var(--color-border)] px-3"><option>Idea</option><option>Pre-seed</option><option>Seed</option><option>Series A</option><option>Growth</option></select></div>
              <div><label className="mb-1.5 block text-sm font-medium">Industry</label><input name="industry" required value={form.industry} onChange={handleChange} placeholder="Fintech, SaaS, Health..." className="h-11 w-full rounded-lg border border-[var(--color-border)] px-3" /></div>
              <div><label className="mb-1.5 block text-sm font-medium">Founder role</label><input name="role" required value={form.role} onChange={handleChange} placeholder="CEO" className="h-11 w-full rounded-lg border border-[var(--color-border)] px-3" /></div>
              <div><label className="mb-1.5 block text-sm font-medium">Primary responsibility</label><input name="primaryResponsibility" required value={form.primaryResponsibility} onChange={handleChange} placeholder="Product and strategy" className="h-11 w-full rounded-lg border border-[var(--color-border)] px-3" /></div>
              <div><label className="mb-1.5 block text-sm font-medium">Total founders</label><input name="totalFounders" type="number" min="1" max="50" required value={form.totalFounders} onChange={handleChange} className="h-11 w-full rounded-lg border border-[var(--color-border)] px-3" /></div>
              <div><label className="mb-1.5 block text-sm font-medium">Your agreed equity (%)</label><input name="initialEquity" type="number" min="0.01" max="100" step="0.01" required value={form.initialEquity} onChange={handleChange} className="h-11 w-full rounded-lg border border-[var(--color-border)] px-3" /></div>
              <div><label className="mb-1.5 block text-sm font-medium">Country</label><input name="country" required value={form.country} onChange={handleChange} className="h-11 w-full rounded-lg border border-[var(--color-border)] px-3" /></div>
              <div><label className="mb-1.5 block text-sm font-medium">Time zone</label><input name="timeZone" required value={form.timeZone} onChange={handleChange} className="h-11 w-full rounded-lg border border-[var(--color-border)] px-3" /></div>
              <div><label className="mb-1.5 block text-sm font-medium">Availability</label><select name="founderStatus" value={form.founderStatus} onChange={handleChange} className="h-11 w-full rounded-lg border border-[var(--color-border)] px-3"><option value="AVAILABLE">Available</option><option value="BUSY">Busy</option><option value="ON_LEAVE">On leave</option></select></div>
            </div>
            </>}

            {error && (
              <p className="text-sm text-[var(--color-danger)]">{error}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 rounded-lg bg-[var(--color-primary)] text-white font-semibold text-sm hover:bg-[var(--color-primary-hover)] disabled:opacity-50 transition-colors"
            >
              {loading ? "Creating account…" : "Create account"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[var(--color-text-secondary)]">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-medium text-[var(--color-primary)] hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
