# Private feedback inbox setup

The public Feedback page sends anonymous ratings and optional comments to a private Supabase table. Visitors cannot browse submissions. The owner inbox is at `/feedback-admin` and requires the password configured below.

Ask a parent or teacher to help create and manage the Supabase project. Review the provider's current plan and limits before connecting it.

## 1. Create the table

In Supabase, open **SQL Editor**, create a query, paste this SQL, and run it:

```sql
create table if not exists public.app_feedback (
  id uuid primary key default gen_random_uuid(),
  rating smallint not null check (rating between 1 and 5),
  comment text not null default '' check (char_length(comment) <= 500),
  created_at timestamptz not null default now()
);

alter table public.app_feedback enable row level security;
revoke all on table public.app_feedback from anon, authenticated;
grant select, insert, delete on table public.app_feedback to service_role;
```

There are no public read policies. The app's server API uses the secret key to accept a submission and show it in the password-protected owner inbox.

## 2. Configure the local app

Copy the four variable names from `.env.example` into your ignored `.env` file. Fill them in:

- `GEMINI_API_KEY`: existing Google AI Studio key for Medicine AI.
- `SUPABASE_URL`: the project's URL from Supabase **Settings → API**.
- `SUPABASE_SECRET_KEY`: a Supabase server-side secret key. Never use a `NEXT_PUBLIC_` prefix or put this value in browser code.
- `FEEDBACK_ADMIN_PASSWORD`: a long, unique password for the private inbox.

Save `.env` and restart the local server. Open `/feedback-admin` on localhost to view submissions.

## 3. Configure Vercel

In the Vercel `safe-route` project's **Settings → Environment Variables**, add the same three feedback variables (`SUPABASE_URL`, `SUPABASE_SECRET_KEY`, and `FEEDBACK_ADMIN_PASSWORD`) for **Production**. Keep the existing `GEMINI_API_KEY` there too. Save, push the app changes to GitHub, and wait for a new deployment to show **Ready**.

Open `https://saferouteplus.vercel.app/feedback-admin` and enter the inbox password to see or delete submissions. Do not share the password or Supabase secret key.
