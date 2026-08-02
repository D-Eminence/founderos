# Deploying FounderOS on Pxxl

FounderOS is configured as a Node.js / Next.js web service.

## Project settings

The repository includes `pxxl.toml`, which pins these values for GitHub-backed builds.

- Repository: `Akosempire/founderos`
- Branch: `main`
- Base directory: leave empty
- Install command: `npm install`
- Build command: `npm run build`
- Start command: `npm start`
- Port: use Pxxl's injected `PORT` value (the start script binds to it on `0.0.0.0`)
- Health endpoint: `/api/health`

The build generates the PostgreSQL Prisma client before compiling Next.js. Production schema
changes are applied separately through reviewed Supabase migrations. The runtime start command
runs only `next start`, keeping database tooling out of Pxxl's build and supervised web-process
lifecycle.

## Required environment variables

Add these in the Pxxl project's Environment Variables panel before the first deploy:

```env
DATABASE_URL=postgresql://...
AUTH_SECRET=...
APP_URL=https://founderos.pxxlspace.cv
AUTH_URL=https://founderos.pxxlspace.cv
NEXTAUTH_URL=https://founderos.pxxlspace.cv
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
`DATABASE_URL`. Do not use `localhost`. The three application/auth URL values must remain
`https://founderos.pxxlspace.cv`, then redeploy after changing them.

## Custom domain routing

In Pxxl, attach `founderos.pxxlspace.cv` to the FounderOS project from the project's
Domains tab. Confirm the project port matches Pxxl's injected `PORT`, enable Force HTTPS,
then use **Resync Proxy** from the domain page. Confirm SSL shows **Covered**. The app sends
a permanent redirect from any alternate production hostname to the canonical custom domain;
`/api/health` is excluded so Pxxl can probe the container directly.

Production containers do not have durable local file storage. Configure S3-compatible
storage (AWS S3 or Cloudflare R2) before enabling file uploads.

## After changing environment variables

Redeploy the project. Pxxl injects updated variables only into a new deployment.
