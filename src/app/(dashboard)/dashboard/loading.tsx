export default function DashboardLoading() {
  return <div className="space-y-4" aria-busy="true"><div className="h-8 w-56 animate-pulse rounded bg-[var(--color-surface-2)]"/><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{Array.from({ length: 4 }, (_, index) => <div key={index} className="h-28 animate-pulse rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]"/>)}</div><div className="h-72 animate-pulse rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]"/></div>;
}
