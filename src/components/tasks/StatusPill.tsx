import { getStatusMeta } from "@/lib/tasks";

export function StatusPill({ status }: { status: string }) {
  const meta = getStatusMeta(status);
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${meta.color}`}
    >
      {meta.label}
    </span>
  );
}
