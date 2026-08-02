# Deploying FounderOS on Pxxl

FounderOS is configured as a Node.js / Next.js web service.

## Project settings

- Repository: `Akosempire/founderos`
- Branch: `main`
- Base directory: leave empty
- Install command: `npm install`
- Build command: `npm run build`
- Start command: `npm start`
- Port: use Pxxl's injected `PORT` value (the start script binds to it on `0.0.0.0`)
- Health endpoint: `/api/health`

The start command runs `prisma db push` before starting Next.js. This safely applies the
current Prisma schema on a new database and is repeatable across deployments.

## Required environment variables

Add these in the Pxxl project's Environment Variables panel before the first deploy:

```env
DATABASE_URL=postgresql://...
AUTH_SECRET=...
AUTH_URL=https://your-project.pxxl.pro
NEXTAUTH_URL=https://your-project.pxxl.pro
NEXTAUTH_SECRET=...
EMAIL_PROVIDER=sendhiiv
SENDHIIV_API_KEY=...
EMAIL_FROM=FounderOS <noreply@your-verified-domain.com>
CRON_SECRET=...
UPLOAD_DRIVER=s3
S3_BUCKET=...
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
AWS_REGION=...
S3_ENDPOINT=...
S3_PUBLIC_URL=...
```

Use either Pxxl managed PostgreSQL or Neon and copy its external connection URL into
`DATABASE_URL`. Do not use `localhost`. Update both auth URL values when attaching a custom
domain, then redeploy.

Production containers do not have durable local file storage. Configure S3-compatible
storage (AWS S3 or Cloudflare R2) before enabling file uploads.

## After changing environment variables

Redeploy the project. Pxxl injects updated variables only into a new deployment.
