# FounderOS — Storage, Task Detail, Investor & Board

## 1. Resend + S3/R2

### Email (`src/lib/email` + `src/lib/notify`)
- `EMAIL_PROVIDER=console|resend`
- `notifyFounder()` creates in-app notification and optionally emails via Resend
- Set `RESEND_API_KEY` + `EMAIL_FROM` for production

### Storage (`src/lib/storage.ts`)
- `UPLOAD_DRIVER=local|s3|r2`
- Local → `public/uploads/`
- S3/R2 via `@aws-sdk/client-s3` (R2 uses `S3_ENDPOINT` + `forcePathStyle`)
- `POST /api/upload` returns `{ fileName, fileUrl, fileSize, mimeType, key }`

## 2. Richer task detail (`/dashboard/tasks/[id]`)
- **Request extension** modal (reason, evidence, new date)
- **Attachment dropzone** — upload → storage → attach to task
- **Dependency picker** — select another task this one depends on
- Comments + activity timeline (including extension / dependency / attachment events)
- Quick status actions

## 3. Investor portal module
- Models: `Investor`, `InvestorUpdate`
- `GET/POST /api/investors`
- UI: `/dashboard/investors` — list + add (Angel / VC / Strategic / Advisor)

## 4. Board module
- Models: `BoardMember`, `BoardMeeting`
- `GET/POST /api/board` (`kind: member|meeting`)
- UI: `/dashboard/board` — members + schedule meetings with agenda

## After pull
```bash
npx prisma generate
npx prisma db push
npm install   # picks up @aws-sdk/client-s3 + resend
npm run dev
```
