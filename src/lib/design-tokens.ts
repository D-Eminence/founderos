/**
 * FounderOS Design Tokens
 * Single source of truth for colors, spacing, radius, etc.
 * Matches the Design System PDF and original reference images.
 */

export const colors = {
  background: "#F4F4F5",
  surface: "#FFFFFF",
  surface2: "#FAFAFA",
  border: "#E4E4E7",
  borderStrong: "#D4D4D8",

  primary: "#176ED3",
  primaryHover: "#1259AB",
  primarySoft: "#E8F1FC",
  accent: "#176ED3",
  accentSoft: "#EDF5FD",

  textPrimary: "#18181B",
  textSecondary: "#71717A",
  textTertiary: "#A1A1AA",

  success: "#10B981",
  warning: "#F59E0B",
  danger: "#EF4444",
  info: "#3B82F6",
} as const;

export const darkColors = {
  background: "#09090B",
  surface: "#18181B",
  surface2: "#27272A",
  border: "#3F3F46",
  borderStrong: "#52525B",

  primary: "#176ED3",
  primaryHover: "#3687E5",
  primarySoft: "#102E52",
  accent: "#176ED3",
  accentSoft: "#0E2948",

  textPrimary: "#FAFAFA",
  textSecondary: "#A1A1AA",
  textTertiary: "#71717A",
} as const;

export const spacing = {
  1: "4px",
  2: "8px",
  3: "12px",
  4: "16px",
  5: "20px",
  6: "24px",
  8: "32px",
  10: "40px",
  12: "48px",
} as const;

export const radius = {
  sm: "6px",
  md: "8px",
  lg: "12px",
  xl: "16px",
  "2xl": "20px",
  full: "9999px",
} as const;

export const typography = {
  display: { size: "32px", leading: "38px", weight: 700 },
  h1: { size: "24px", leading: "30px", weight: 700 },
  h2: { size: "18px", leading: "24px", weight: 600 },
  h3: { size: "14px", leading: "20px", weight: 600 },
  body: { size: "14px", leading: "20px", weight: 400 },
  bodySmall: { size: "13px", leading: "18px", weight: 400 },
  caption: { size: "12px", leading: "16px", weight: 400 },
  mono: { size: "13px", leading: "21px", weight: 500 },
} as const;

// Task status mapping (used across the app)
export const taskStatus = {
  TODO: { label: "Todo", color: "bg-zinc-100 text-zinc-600" },
  IN_PROGRESS: { label: "In Progress", color: "bg-blue-50 text-blue-700" },
  BLOCKED: { label: "Blocked", color: "bg-amber-50 text-amber-700" },
  REVIEW: { label: "Review", color: "bg-purple-50 text-purple-700" },
  COMPLETED: { label: "Completed", color: "bg-teal-50 text-teal-700" },
  REJECTED: { label: "Rejected", color: "bg-red-50 text-red-700" },
  ARCHIVED: { label: "Archived", color: "bg-zinc-50 text-zinc-500" },
} as const;

// Performance levels for Contribution Score
export const performanceLevels = {
  EXCELLENT: { label: "Excellent", min: 90, color: "text-emerald-600" },
  GOOD: { label: "Good", min: 75, color: "text-teal-600" },
  NEEDS_ATTENTION: { label: "Needs Attention", min: 60, color: "text-amber-600" },
  POOR: { label: "Poor", min: 40, color: "text-orange-600" },
  CRITICAL: { label: "Critical", min: 0, color: "text-red-600" },
} as const;
