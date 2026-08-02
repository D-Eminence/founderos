/**
 * Task domain helpers & constants
 */

export const TASK_STATUSES = [
  { value: "DRAFT", label: "Draft", color: "bg-zinc-100 text-zinc-700 border-zinc-200" },
  { value: "ASSIGNED", label: "Assigned", color: "bg-blue-50 text-blue-700 border-blue-200" },
  { value: "ACCEPTED", label: "Accepted", color: "bg-cyan-50 text-cyan-700 border-cyan-200" },
  { value: "IN_PROGRESS", label: "In Progress", color: "bg-blue-50 text-blue-700 border-blue-200" },
  { value: "BLOCKED", label: "Blocked", color: "bg-amber-50 text-amber-700 border-amber-200" },
  { value: "SUBMITTED", label: "Submitted", color: "bg-purple-50 text-purple-700 border-purple-200" },
  { value: "IN_REVIEW", label: "In Review", color: "bg-purple-50 text-purple-700 border-purple-200" },
  { value: "CHANGES_REQUESTED", label: "Changes Requested", color: "bg-orange-50 text-orange-700 border-orange-200" },
  { value: "COMPLETED", label: "Completed", color: "bg-teal-50 text-teal-700 border-teal-200" },
  { value: "OVERDUE", label: "Overdue", color: "bg-red-50 text-red-700 border-red-200" },
  { value: "DEFAULT_REVIEW", label: "Default Review", color: "bg-red-50 text-red-800 border-red-300" },
  { value: "DEFAULTED", label: "Defaulted", color: "bg-red-100 text-red-900 border-red-300" },
  { value: "ARCHIVED", label: "Archived", color: "bg-zinc-50 text-zinc-500 border-zinc-200" },
] as const;

export const TASK_PRIORITIES = [
  { value: "LOW", label: "Low", color: "text-zinc-500" },
  { value: "MEDIUM", label: "Medium", color: "text-blue-600" },
  { value: "HIGH", label: "High", color: "text-amber-600" },
  { value: "URGENT", label: "Urgent", color: "text-red-600" },
] as const;

export function getStatusMeta(status: string) {
  return TASK_STATUSES.find((s) => s.value === status) || TASK_STATUSES[0];
}

export function getPriorityMeta(priority: string) {
  return TASK_PRIORITIES.find((p) => p.value === priority) || TASK_PRIORITIES[1];
}

export type TaskStatusValue = (typeof TASK_STATUSES)[number]["value"];
export type TaskPriorityValue = (typeof TASK_PRIORITIES)[number]["value"];
