import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Check,
  CheckCircle2,
  ClipboardCheck,
  FileClock,
  Fingerprint,
  Gauge,
  LayoutDashboard,
  Scale,
  ShieldCheck,
  Sparkles,
  Users,
  Vote,
} from "lucide-react";

const features = [
  {
    icon: ClipboardCheck,
    title: "Commitments stay visible",
    description:
      "Assign ownership, define evidence, and follow every commitment from promise to completion.",
  },
  {
    icon: Gauge,
    title: "Contribution becomes measurable",
    description:
      "See workload, delivery patterns, and founder contribution in one shared operating view.",
  },
  {
    icon: Scale,
    title: "Equity has context",
    description:
      "Connect ownership decisions to documented contribution, approvals, and a clear historical trail.",
  },
  {
    icon: Vote,
    title: "Decisions do not disappear",
    description:
      "Run founder votes, record outcomes, and keep governance accessible to the entire founding team.",
  },
  {
    icon: FileClock,
    title: "One reliable company record",
    description:
      "Keep activity, agreements, defaults, and important changes organized for future diligence.",
  },
  {
    icon: ShieldCheck,
    title: "Built for sensitive conversations",
    description:
      "Use a consistent process for accountability before tension becomes a founder-level crisis.",
  },
];

const steps = [
  {
    number: "01",
    title: "Create the workspace",
    description:
      "One founder sets up the company, ownership structure, and operating expectations.",
  },
  {
    number: "02",
    title: "Invite your co-founders",
    description:
      "Each co-founder joins through a private invitation with their proposed role and equity.",
  },
  {
    number: "03",
    title: "Run from shared facts",
    description:
      "Track work, contribution, decisions, and ownership from the same source of truth.",
  },
];

function BrandMark() {
  return (
    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--color-primary)] text-white shadow-[0_8px_24px_rgba(23,110,211,0.24)]">
      <Fingerprint className="h-5 w-5" aria-hidden="true" />
    </span>
  );
}

function ProductPreview() {
  return (
    <div className="relative mx-auto w-full max-w-[650px]">
      <div className="absolute -inset-8 -z-10 rounded-[40px] bg-[rgba(23,110,211,0.12)] blur-3xl" />
      <div className="overflow-hidden rounded-2xl border border-white/80 bg-white shadow-[0_32px_80px_rgba(24,39,75,0.18)] ring-1 ring-black/5">
        <div className="flex h-10 items-center gap-1.5 border-b border-zinc-200 bg-zinc-50 px-4">
          <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
          <span className="ml-3 rounded-md bg-white px-3 py-1 text-[9px] font-medium text-zinc-400 ring-1 ring-zinc-200">
            app.founderos.com/dashboard
          </span>
        </div>

        <div className="grid min-h-[390px] grid-cols-[70px_1fr] sm:grid-cols-[154px_1fr]">
          <aside className="border-r border-zinc-200 bg-[#F8FAFD] p-3 sm:p-4">
            <div className="mb-7 flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--color-primary)] text-white">
                <Fingerprint className="h-4 w-4" />
              </span>
              <span className="hidden text-xs font-bold sm:block">FounderOS</span>
            </div>
            <div className="space-y-1.5">
              {[
                [LayoutDashboard, "Overview", true],
                [ClipboardCheck, "Tasks", false],
                [BarChart3, "Contribution", false],
                [Scale, "Equity", false],
                [Users, "Team", false],
                [Vote, "Voting", false],
              ].map(([Icon, label, active]) => {
                const ItemIcon = Icon as typeof LayoutDashboard;
                return (
                  <div
                    key={label as string}
                    className={`flex items-center gap-2 rounded-lg px-2 py-2 text-[10px] font-semibold ${
                      active
                        ? "bg-[var(--color-primary-soft)] text-[var(--color-primary)]"
                        : "text-zinc-400"
                    }`}
                  >
                    <ItemIcon className="h-3.5 w-3.5 shrink-0" />
                    <span className="hidden sm:block">{label as string}</span>
                  </div>
                );
              })}
            </div>
          </aside>

          <div className="min-w-0 bg-white p-4 sm:p-6">
            <div className="mb-5 flex items-start justify-between">
              <div>
                <p className="text-[10px] font-medium text-zinc-400">MONDAY, AUGUST 2</p>
                <h3 className="mt-1 text-base font-bold text-zinc-900 sm:text-lg">Good morning, Amina</h3>
              </div>
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E8F1FC] text-[10px] font-bold text-[var(--color-primary)]">
                AK
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {[
                ["Founder alignment", "92%", "+4 this week"],
                ["Open commitments", "08", "3 due soon"],
                ["Contribution score", "86", "On track"],
              ].map(([label, value, note]) => (
                <div key={label} className="rounded-xl border border-zinc-200 p-3">
                  <p className="truncate text-[9px] font-medium text-zinc-400">{label}</p>
                  <p className="mt-2 text-xl font-bold tracking-tight text-zinc-900">{value}</p>
                  <p className="mt-1 text-[9px] font-semibold text-[var(--color-primary)]">{note}</p>
                </div>
              ))}
            </div>

            <div className="mt-3 grid gap-3 sm:grid-cols-[1.3fr_0.7fr]">
              <div className="rounded-xl border border-zinc-200 p-3.5">
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-[10px] font-bold text-zinc-800">Weekly commitments</p>
                  <span className="text-[9px] font-semibold text-[var(--color-primary)]">View all</span>
                </div>
                <div className="space-y-2.5">
                  {[
                    ["Close product validation round", "AK", "Done"],
                    ["Review investor data room", "TO", "In review"],
                    ["Publish August growth plan", "NM", "In progress"],
                  ].map(([task, owner, status], index) => (
                    <div key={task} className="flex items-center gap-2 border-t border-zinc-100 pt-2.5 first:border-0 first:pt-0">
                      <span
                        className={`h-2 w-2 shrink-0 rounded-full ${
                          index === 0 ? "bg-emerald-500" : "bg-[var(--color-primary)]"
                        }`}
                      />
                      <p className="min-w-0 flex-1 truncate text-[9px] font-medium text-zinc-600">{task}</p>
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-zinc-100 text-[7px] font-bold text-zinc-500">
                        {owner}
                      </span>
                      <span className="hidden text-[8px] text-zinc-400 sm:block">{status}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl bg-[#F5F9FE] p-3.5 ring-1 ring-[#DCEAF9]">
                <div className="flex items-center justify-between">
                  <p className="text-[10px] font-bold text-zinc-800">Team pulse</p>
                  <Sparkles className="h-3.5 w-3.5 text-[var(--color-primary)]" />
                </div>
                <div className="mx-auto mt-4 flex h-20 w-20 items-center justify-center rounded-full border-[7px] border-[#BFD8F5] border-t-[var(--color-primary)]">
                  <div className="text-center">
                    <p className="text-lg font-bold text-zinc-900">4/4</p>
                    <p className="text-[7px] text-zinc-400">active</p>
                  </div>
                </div>
                <p className="mt-4 text-center text-[8px] leading-4 text-zinc-500">
                  Every founder has updated their commitments this week.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="absolute -bottom-6 -left-3 hidden items-center gap-3 rounded-xl border border-zinc-200 bg-white px-4 py-3 shadow-xl sm:flex">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
          <CheckCircle2 className="h-4 w-4" />
        </span>
        <div>
          <p className="text-[10px] font-bold text-zinc-800">Commitment completed</p>
          <p className="text-[9px] text-zinc-400">Evidence verified by the team</p>
        </div>
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <main className="overflow-hidden bg-white text-zinc-950">
      <header className="relative z-20 border-b border-zinc-200/80 bg-white/90 backdrop-blur">
        <nav className="mx-auto flex h-18 max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-10" aria-label="Primary navigation">
          <Link href="/" className="flex items-center gap-2.5" aria-label="FounderOS home">
            <BrandMark />
            <span className="text-lg font-bold tracking-tight">FounderOS</span>
          </Link>
          <div className="hidden items-center gap-8 text-sm font-medium text-zinc-600 md:flex">
            <a href="#platform" className="transition-colors hover:text-zinc-950">Platform</a>
            <a href="#how-it-works" className="transition-colors hover:text-zinc-950">How it works</a>
            <a href="#principles" className="transition-colors hover:text-zinc-950">Why FounderOS</a>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <Link href="/login" className="px-3 py-2 text-sm font-semibold text-zinc-700 transition-colors hover:text-zinc-950">
              Sign in
            </Link>
            <Link href="/register" className="inline-flex h-10 items-center justify-center rounded-lg bg-[var(--color-primary)] px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-[var(--color-primary-hover)]">
              Get started
            </Link>
          </div>
        </nav>
      </header>

      <section className="relative border-b border-zinc-200 bg-[#F8FAFD]">
        <div
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, rgba(23,110,211,0.13) 1px, transparent 0)",
            backgroundSize: "28px 28px",
            maskImage: "linear-gradient(to bottom, black, transparent 82%)",
          }}
        />
        <div className="pointer-events-none absolute left-1/2 top-0 h-[520px] w-[760px] -translate-x-1/2 rounded-full bg-[rgba(23,110,211,0.08)] blur-[100px]" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-16 px-5 py-20 sm:px-8 sm:py-24 lg:grid-cols-[0.9fr_1.1fr] lg:px-10 lg:py-28">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#CFE1F7] bg-white px-3 py-1.5 text-xs font-semibold text-[var(--color-primary)] shadow-sm">
              <Sparkles className="h-3.5 w-3.5" />
              The operating system for co-founders
            </div>
            <h1 className="mt-7 text-4xl font-bold leading-[1.05] tracking-[-0.04em] text-zinc-950 sm:text-6xl lg:text-[64px]">
              Build the company.
              <span className="block text-[var(--color-primary)]">Keep the founders aligned.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-zinc-600">
              One shared system for commitments, contribution, ownership, and decisions. FounderOS turns difficult founder conversations into clear operating processes.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/register" className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-6 text-sm font-semibold text-white shadow-[0_12px_30px_rgba(23,110,211,0.24)] transition hover:-translate-y-0.5 hover:bg-[var(--color-primary-hover)]">
                Create your workspace
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/login" className="inline-flex h-12 items-center justify-center rounded-xl border border-zinc-300 bg-white px-6 text-sm font-semibold text-zinc-800 shadow-sm transition hover:border-zinc-400 hover:bg-zinc-50">
                Open FounderOS
              </Link>
            </div>
            <div className="mt-7 flex flex-col gap-2.5 text-sm text-zinc-600 sm:flex-row sm:gap-6">
              {["One founder signs up", "Invite co-founders privately", "No credit card required"].map((item) => (
                <span key={item} className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-[var(--color-primary)]" />
                  {item}
                </span>
              ))}
            </div>
          </div>

          <ProductPreview />
        </div>
      </section>

      <section id="principles" className="border-b border-zinc-200 bg-white py-8">
        <div className="mx-auto grid max-w-7xl gap-6 px-5 sm:grid-cols-3 sm:px-8 lg:px-10">
          {[
            ["Shared visibility", "Everyone sees the same commitments and decisions."],
            ["Clear accountability", "Ownership is explicit before work begins."],
            ["Documented governance", "Important changes always have context."],
          ].map(([title, description]) => (
            <div key={title} className="flex items-start gap-3 py-2">
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                <CheckCircle2 className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-bold text-zinc-900">{title}</p>
                <p className="mt-1 text-sm leading-6 text-zinc-500">{description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="platform" className="bg-white py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="max-w-2xl">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-[var(--color-primary)]">Founder operations</p>
            <h2 className="mt-4 text-3xl font-bold tracking-[-0.03em] text-zinc-950 sm:text-5xl">The system behind a healthy founding team.</h2>
            <p className="mt-5 text-lg leading-8 text-zinc-600">
              Replace scattered chats, vague expectations, and memory-based decisions with a workspace designed for founder accountability.
            </p>
          </div>

          <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <article key={feature.title} className="group rounded-2xl border border-zinc-200 bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-[#BFD8F5] hover:shadow-[0_18px_45px_rgba(24,39,75,0.09)]">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)] transition group-hover:bg-[var(--color-primary)] group-hover:text-white">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-5 text-lg font-bold text-zinc-900">{feature.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-zinc-600">{feature.description}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="border-y border-zinc-200 bg-[#F8FAFD] py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="grid gap-12 lg:grid-cols-[0.72fr_1.28fr] lg:items-start">
            <div className="lg:sticky lg:top-24">
              <p className="text-sm font-bold uppercase tracking-[0.18em] text-[var(--color-primary)]">How it works</p>
              <h2 className="mt-4 text-3xl font-bold tracking-[-0.03em] text-zinc-950 sm:text-5xl">Start together. Stay accountable.</h2>
              <p className="mt-5 text-base leading-7 text-zinc-600">
                FounderOS is designed around a simple rule: one founder creates the company workspace, then invites the rest of the founding team.
              </p>
            </div>
            <div className="space-y-4">
              {steps.map((step) => (
                <article key={step.number} className="grid gap-4 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:grid-cols-[70px_1fr] sm:p-8">
                  <span className="text-3xl font-bold tracking-[-0.04em] text-[#B5D1F2]">{step.number}</span>
                  <div>
                    <h3 className="text-xl font-bold text-zinc-900">{step.title}</h3>
                    <p className="mt-2 max-w-lg text-sm leading-7 text-zinc-600">{step.description}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="relative overflow-hidden rounded-[28px] bg-[#0B1F38] px-6 py-14 text-center text-white shadow-[0_28px_70px_rgba(11,31,56,0.22)] sm:px-12 sm:py-20">
            <div className="absolute -right-24 -top-28 h-72 w-72 rounded-full bg-[rgba(23,110,211,0.42)] blur-3xl" />
            <div className="absolute -bottom-40 -left-20 h-80 w-80 rounded-full bg-[rgba(23,110,211,0.28)] blur-3xl" />
            <div className="relative mx-auto max-w-3xl">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/15">
                <Users className="h-6 w-6 text-[#7AB5F5]" />
              </span>
              <h2 className="mt-6 text-3xl font-bold tracking-[-0.03em] sm:text-5xl">Build trust into how your company operates.</h2>
              <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-slate-300">
                Give every founder clarity on ownership, responsibility, performance, and the decisions shaping the company.
              </p>
              <Link href="/register" className="mt-8 inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] px-6 text-sm font-semibold text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-[#3687E5]">
                Create your founder workspace
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-10">
          <div className="flex items-center gap-2.5">
            <BrandMark />
            <div>
              <p className="text-sm font-bold">FounderOS</p>
              <p className="text-xs text-zinc-500">Ownership meets responsibility.</p>
            </div>
          </div>
          <div className="flex items-center gap-5 text-sm font-medium text-zinc-500">
            <Link href="/login" className="hover:text-zinc-900">Sign in</Link>
            <Link href="/register" className="hover:text-zinc-900">Create account</Link>
          </div>
        </div>
      </footer>
    </main>
  );
}
