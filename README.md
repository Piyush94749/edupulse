# EDUPULSE

EDUPULSE is an exam-preparation application for Class 11, Class 12, IOE and CEE students.

## Development

```powershell
npm install
npm run dev
```

Open `http://localhost:3000`.

The current question repository supports JSON locally and Supabase when configured. JSON files under `data/` are temporary migration seed files; do not serve them publicly.

## Supabase setup

1. Create a Supabase project.
2. Copy `.env.example` to `.env.local`.
3. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
4. Apply `supabase/migrations/202612250001_initial.sql` using Supabase SQL Editor or Supabase CLI.
5. Set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` only in a secure server/CLI environment.
6. Run:

```powershell
npm run import:questions
```

Never commit or expose `SUPABASE_SERVICE_ROLE_KEY` in `NEXT_PUBLIC_*` variables or browser code.

## Current structure

- `app/`: Next.js App Router pages and layout
- `components/`: shared React components
- `lib/`: catalog and question repository
- `data/`: private JSON seed data for migration/local fallback
- `scripts/import-questions.ts`: validated question importer
- `supabase/migrations/`: database schema and RLS
- `public/images/`: public images

## Security

Supabase RLS is included, but roles and policies must be tested before production. The public question/options views intentionally omit answer-key fields. Server-side scoring and secure admin operations should be added before relying on this as an exam-security boundary.
