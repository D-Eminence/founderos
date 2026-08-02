"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: "▣" },
  { href: "/dashboard/tasks", label: "Workboard", icon: "☐" },
  { href: "/dashboard/activity", label: "Activity", icon: "•" },
  { href: "/dashboard/team", label: "Founders", icon: "♟" },
  { href: "/dashboard/accountability", label: "Accountability", icon: "⚖" },
  { href: "/dashboard/contribution", label: "Contribution", icon: "◎" },
  { href: "/dashboard/content", label: "Weekly content", icon: "+" },
  { href: "/dashboard/equity", label: "Equity", icon: "%" },
  { href: "/dashboard/voting", label: "Voting", icon: "◉" },
  { href: "/dashboard/investors", label: "Investors", icon: "◇" },
  { href: "/dashboard/board", label: "Board", icon: "▤" },
  { href: "/dashboard/notifications", label: "Notifications", icon: "○" },
  { href: "/dashboard/audit", label: "Audit log", icon: "☰" },
];

export function Sidebar() {
  const pathname = usePathname();
  return <aside className="hidden h-full w-60 shrink-0 flex-col border-r border-[var(--color-border)] bg-[var(--color-surface)] md:flex">
    <div className="flex h-14 items-center border-b border-[var(--color-border)] px-5"><Link href="/dashboard" className="text-lg font-bold tracking-tight">FounderOS</Link></div>
    <nav className="flex-1 space-y-0.5 overflow-y-auto p-3">{navItems.map((item) => { const active = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href)); return <Link key={item.href} href={item.href} className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${active ? "bg-[var(--color-primary-soft)] text-[var(--color-primary)]" : "text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-2)] hover:text-[var(--color-text-primary)]"}`}><span className="w-4 text-center opacity-70">{item.icon}</span>{item.label}</Link>; })}</nav>
    <div className="border-t border-[var(--color-border)] p-3"><div className="flex items-center gap-3 px-3 py-2"><div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-primary)] text-xs font-semibold text-white">F</div><div><p className="text-sm font-medium">Founder workspace</p><p className="text-xs text-[var(--color-text-tertiary)]">Shared visibility</p></div></div></div>
  </aside>;
}
