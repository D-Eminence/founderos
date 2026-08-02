/**
 * FounderOS Core Domain Types
 * These types form the backbone of the data model.
 */

export type FounderStatus = "AVAILABLE" | "BUSY" | "ON_LEAVE" | "INACTIVE";

export type TaskStatus =
  | "TODO"
  | "IN_PROGRESS"
  | "BLOCKED"
  | "REVIEW"
  | "COMPLETED"
  | "REJECTED"
  | "ARCHIVED";

export type TaskPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

export type DefaultStage =
  | "NONE"
  | "FRIENDLY_REMINDER"
  | "WARNING"
  | "PERFORMANCE_REVIEW"
  | "EQUITY_ADJUSTMENT_TRIGGER";

export type PerformanceLevel =
  | "EXCELLENT"
  | "GOOD"
  | "NEEDS_ATTENTION"
  | "POOR"
  | "CRITICAL";

export interface Company {
  id: string;
  name: string;
  slug: string;
  createdAt: Date;
  // Future: vesting, ESOP, etc.
}

export interface Founder {
  id: string;
  userId: string; // Auth provider ID
  companyId: string;
  name: string;
  email: string;
  role: string; // e.g. "Co-Founder", "CEO", "CTO"
  department?: string;
  photoUrl?: string;
  founderSince: Date;
  currentEquity: number; // e.g. 20.0
  contributionScore: number; // 0-100
  weeklyScore: number;
  monthlyScore: number;
  status: FounderStatus;
  hasCompletedOnboarding: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface FounderAgreement {
  id: string;
  founderId: string;
  companyId: string;
  version: string;
  documentHash: string;
  signedAt: Date;
  fullName: string;
  ipAddress: string;
  device: string;
  // Stored permanently - never deleted
}

export interface Task {
  id: string;
  companyId: string;
  title: string;
  description?: string;
  priority: TaskPriority;
  status: TaskStatus;
  projectId?: string;
  milestoneId?: string;
  assignedById: string;
  assignedToId: string;
  assignedAt: Date;
  dueDate?: Date;
  estimatedHours?: number;
  acceptanceCriteria?: string;
  deliverables?: string;
  approvalRequired: boolean;
  completedAt?: Date;
  reviewStatus?: "PENDING" | "APPROVED" | "REJECTED";
  createdAt: Date;
  updatedAt: Date;
}

export interface TaskActivity {
  id: string;
  taskId: string;
  actorId: string;
  action:
    | "ASSIGNED"
    | "STARTED"
    | "COMMENT_ADDED"
    | "ATTACHMENT_UPLOADED"
    | "DEADLINE_EXTENDED"
    | "COMPLETED"
    | "APPROVED"
    | "REJECTED"
    | "STATUS_CHANGED";
  metadata?: Record<string, any>;
  createdAt: Date;
}

export interface WeeklyContribution {
  id: string;
  founderId: string;
  companyId: string;
  weekStart: Date; // Monday
  weekEnd: Date;
  tasksCompleted: number;
  contentPublished: number;
  meetingsLed: number;
  featuresDelivered: number;
  // ... other metrics
  requirementMet: boolean;
  notes?: string;
}

export interface EquityAdjustment {
  id: string;
  founderId: string;
  companyId: string;
  previousEquity: number;
  newEquity: number;
  delta: number; // e.g. -0.1
  reason: string;
  evidence?: string;
  agreementClause: string;
  verifiedDefaultId?: string;
  approvedById: string;
  appliedAt: Date;
  // Immutable - never deleted or reversed without new grant
}

export interface VerifiedDefault {
  id: string;
  founderId: string;
  taskId: string;
  stage: DefaultStage;
  recordedAt: Date;
  notes?: string;
}

export interface AuditLogEntry {
  id: string;
  companyId: string;
  actorId: string;
  action: string;
  targetType: string;
  targetId: string;
  metadata?: Record<string, any>;
  ipAddress?: string;
  device?: string;
  createdAt: Date;
}
