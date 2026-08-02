import { Sidebar } from "@/components/layout/Sidebar";
import Link from "next/link";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen overflow-hidden bg-[var(--color-background)]">
      <Sidebar />
      <main className="flex-1 overflow-y-auto">
        <div className="h-14 border-b border-[var(--color-border)] bg-[var(--color-surface)] flex items-center justify-between px-4 sm:px-6">
          <div className="text-sm text-[var(--color-text-secondary)]"><Link href="/dashboard" className="font-bold text-[var(--color-text-primary)] md:hidden">FounderOS</Link></div>
          <div className="flex items-center gap-3">
            <Link href="/dashboard/notifications" className="text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]">
              Notifications
            </Link>
            <details className="relative md:hidden"><summary className="flex h-10 cursor-pointer list-none items-center rounded-lg border px-3 text-sm font-medium">Menu</summary><nav className="absolute right-0 z-40 mt-2 grid w-56 gap-1 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-2 shadow-lg">{[["Workspace","/dashboard"],["Workboard","/dashboard/tasks"],["Founders","/dashboard/team"],["Weekly content","/dashboard/content"],["Accountability","/dashboard/accountability"],["Equity","/dashboard/equity"],["Voting","/dashboard/voting"],["Audit log","/dashboard/audit"]].map(([label, href]) => <Link key={href} href={href} className="rounded-lg px-3 py-2.5 text-sm hover:bg-[var(--color-surface-2)]">{label}</Link>)}</nav></details>
          </div>
        </div>
        <div className="p-4 sm:p-6">{children}</div>
      </main>
    </div>
  );
}
