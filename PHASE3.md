# FounderOS — Phase 3: Contribution + Accountability / Default Engine

## Core engine (`src/lib/accountability.ts`)

### Progressive Accountability
| # | Stage | Action |
|---|-------|--------|
| 1 | FRIENDLY_REMINDER | Notification |
| 2 | WARNING | Formal warning notification |
| 3 | PERFORMANCE_REVIEW | Performance review notification |
| 4 | EQUITY_ADJUSTMENT_TRIGGER | Permanent −0.1% equity adjustment + notification |

### Automatic overdue detection
`runOverdueDetection(companyId?)`:
- Finds tasks past dueDate in TODO / IN_PROGRESS / BLOCKED / REVIEW
- Skips if an **approved** extension still covers the date
- Skips if a verified default already exists for that task
- Records VerifiedDefault → Notification → (on 4th) EquityAdjustment
- Everything written to AuditLog

### Weekly contribution helper
`upsertWeeklyContribution` – counts completed tasks in the current week and sets `requirementMet`.

## New APIs

| Endpoint | Purpose |
|----------|---------|
| `POST /api/tasks/[id]/extensions` | Request deadline extension |
| `PATCH /api/tasks/[id]/extensions` | Approve / reject extension |
| `POST /api/accountability/detect` | Run overdue → default detection |
| `GET /api/accountability/detect` | Team defaults + weekly summary |
| `GET /api/notifications` | List notifications |
| `PATCH /api/notifications` | Mark read |
| `POST /api/tasks/[id]/attachments` | Add attachment metadata |
| `POST/GET /api/tasks/[id]/dependencies` | Task dependencies |

## UI

- **`/dashboard/accountability`**
  - Progressive stages legend
  - Team status with default counts
  - “Run overdue detection” button
- **`/dashboard/notifications`**
  - In-app notification list
  - Mark all read

## Schema additions
- `TaskExtensionRequest` + `ExtensionStatus`
- `Notification`

## Still lightweight / future
- Real file upload to S3 / R2 (currently metadata + URL)
- Email delivery of notifications (structure is ready)
- Full dependency graph UI on task detail
- Cron job that calls `/api/accountability/detect` on a schedule
