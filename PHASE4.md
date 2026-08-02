# FounderOS — Phase 4 + Polish

## Phase 4 features

### Equity history UI (`/dashboard/equity`)
- Live cap-table style cards per founder
- Full permanent adjustment history with reason, clause, before/after %
- Adjustments from the default engine appear automatically

### Contribution score engine (`src/lib/contribution-score.ts`)
Weighted factors:
- Task completion rate (35%)
- On-time rate (25%)
- Weekly requirement adherence (25%)
- Default penalty (15%, −8 pts per default, cap 40)
- Levels: Excellent / Good / Needs Attention / Poor / Critical
- `GET/POST /api/contribution` + `/dashboard/contribution` page

### Voting system
- Create proposals (Major Decision, Equity Review, Policy, Roadmap, Hiring, Funding)
- Multiple options, optional anonymity, required majority
- One ballot per founder (changeable while open)
- Live tallies
- Notifications when a vote opens
- `/dashboard/voting` + `POST /api/votes` + `POST /api/votes/[id]/cast`

## Polish items

### File uploads
- `POST /api/upload` (multipart)
- Local disk → `public/uploads/` in development
- `UPLOAD_DRIVER=s3|r2` stub ready for AWS SDK / R2
- Attachments still attach via `/api/tasks/[id]/attachments` using returned URL

### Email notifications
- `src/lib/email` abstraction
- `EMAIL_PROVIDER=console|resend`
- HTML templates with deep links
- Wire into notification creation as needed

### Scheduled detection
- `GET /api/cron/detect`
- Protected by `CRON_SECRET`
- Runs overdue → default detection **and** contribution score recompute for every company
- Example: hourly cron hitting this endpoint

### Dependencies & extensions
- APIs already live from Phase 3
- Extension request / approve / reject
- Dependency add / list

## Run after pull

```bash
npx prisma generate
npx prisma db push
npm run dev
```

Optional cron (every hour):
```bash
curl -H "Authorization: Bearer $CRON_SECRET" https://your-app/api/cron/detect
```
