import { Sidebar } from "@/components/layout/Sidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen overflow-hidden bg-[var(--color-background)]">
      <Sidebar />
      <main className="flex-1 overflow-y-auto">
        <div className="h-14 border-b border-[var(--color-border)] bg-[var(--color-surface)] flex items-center justify-between px-6">
          <div className="text-sm text-[var(--color-text-secondary)]">
            {/* Breadcrumb or page title can go here */}
          </div>
          <div className="flex items-center gap-3">
            <button className="text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]">
              Notifications
            </button>
            <button className="h-8 w-8 rounded-full bg-[var(--color-surface-2)] border border-[var(--color-border)]" />
          </div>
        </div>
        <div className="p-6">{children}</div>
      </main>
    </div>
  );
}
