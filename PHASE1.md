# FounderOS — Phase 1 Complete

## Implemented

### 1. Proper Registration + bcrypt
- `/register` page with name, email, password, optional company name
- Password rules: min 8 chars, 1 uppercase, 1 number
- `POST /api/auth/register` creates **User + Company + Founder** in a single transaction
- Password stored with bcrypt (12 rounds)
- `hasCompletedOnboarding` starts as `false`

### 2. Auth.js / NextAuth (Credentials + JWT)
- Proper password verification with bcrypt
- Session enriched with founder onboarding status, equity, score, etc.
- Middleware blocks all `/dashboard/*` until onboarding is complete

### 3. Multi-document Onboarding (8 documents)
Sequential forced-scroll + e-signature flow for:
1. Founder Agreement
2. Equity Agreement
3. Accountability Policy
4. Contribution Policy
5. Default Policy
6. Weekly Contribution Policy
7. Code of Conduct
8. Privacy Policy

- Progress bar + step indicators
- Each document is permanently recorded
- `hasCompletedOnboarding` is set to `true` **only after the last document**
- Session is refreshed so the user can immediately enter the dashboard

### 4. Access Control
- Unauthenticated users → `/login`
- Authenticated but not onboarded → forced to `/onboarding`
- Fully onboarded users → `/dashboard`
- Already-onboarded users cannot re-enter onboarding

## Flow

```
/register → creates User + Company + Founder (onboarding=false)
     ↓
/login (or auto-login after register)
     ↓
/onboarding (8 sequential documents)
     ↓
hasCompletedOnboarding = true
     ↓
/dashboard
```

## Key files

- `prisma/schema.prisma` – password field added
- `src/auth.ts` – bcrypt verification
- `src/app/(auth)/register/page.tsx`
- `src/app/api/auth/register/route.ts`
- `src/lib/agreements.ts` – all 8 documents
- `src/components/onboarding/MultiDocumentOnboarding.tsx`
- `src/app/(auth)/onboarding/page.tsx`
- `src/middleware.ts` – full protection
- `src/app/api/onboarding/sign/route.ts` – multi-doc aware

## Run

```bash
cd /home/workdir/artifacts/founderos
cp .env.example .env   # set DATABASE_URL + NEXTAUTH_SECRET
npx prisma generate
npx prisma db push
npm run dev
```
