# FounderOS — Phase 2: Task Management

## What was built

### Schema additions
- `TaskComment`
- `TaskAttachment`
- `TaskDependency`
- Relations wired on `Task`

### APIs
| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/tasks` | GET | List tasks (filter by status / assignee / priority) |
| `/api/tasks` | POST | Create task + log ASSIGNED activity |
| `/api/tasks/[id]` | GET | Full task with activities, comments, attachments |
| `/api/tasks/[id]` | PATCH | Update fields + auto activity log for status changes |
| `/api/tasks/[id]/comments` | POST | Add comment + log COMMENT_ADDED |
| `/api/team` | GET | Founders in the company (for assignee dropdown) |

### UI
- **Tasks list** (`/dashboard/tasks`)
  - Status filter pills
  - Task cards with status, priority, due date, assignee avatar
  - Create task modal
- **Task detail** (`/dashboard/tasks/[id]`)
  - Full metadata
  - Quick status change buttons
  - Comments thread
  - Activity timeline (timestamped)
- Design-system compliant status pills and cards

### Activity logging
Every important action is recorded:
- ASSIGNED, STARTED, COMMENT_ADDED, COMPLETED, APPROVED, REJECTED, STATUS_CHANGED

### Access control
All routes require authentication + completed onboarding (enforced by middleware).

## Still open for later phases
- File attachments upload
- Task dependencies UI
- Deadline extension requests
- Notifications on assignment / overdue
- Default detection engine (Phase 3)
