# MIMOS Academy — Programme Control & Monitoring System

Next.js App Router application using JavaScript, Tailwind CSS, lucide-react and Supabase Auth/Postgres.

## Supabase connection

Copy `.env.example` to `.env.local`. The recommended browser key is the Supabase publishable key. The legacy anon key is supported as a fallback. Never add a service-role or secret key to a `NEXT_PUBLIC_*` variable.

```bash
npm install
npm run dev
```

Open `http://localhost:3000/login` and sign in with a Supabase Auth account that has a matching `public.user_profiles` row.

## Database implementation

The connected Supabase project has been migrated directly. It contains:

- `user_profiles` with roles `super_admin`, `programme_manager`, `coordinator`, and `finance`
- `programmes` and `programme_checklists`, with RLS enabled
- `programmes_secure`, an invoker-security view that masks commercial values for coordinators
- private, role-checked database routines and public invoker RPC wrappers for programme saves, deletes, sign-offs and role administration
- automatic checklist generation, completion audit stamping and Realtime publication for `programme_checklists`
- seeded programme `MA-2611-UZMA01`

The older pre-authentication SQL in `supabase/schema.sql` has been superseded by the live migration and must not be used to initialise a new production database. Use the current schema in the connected Supabase project as the source of truth until a versioned migration bundle is exported.

## Role model

- `super_admin`: user administration and full programme/commercial access
- `programme_manager`: programme oversight and commercial access
- `coordinator`: operational programme work; commercial values are masked in the database view and inaccessible from the base table
- `finance`: commercial access and finance sign-off

The user interface is not the security boundary. RLS, column grants, private database functions and the masked view enforce permissions in Postgres.

## Important deployment notes

- Set the same environment variables in Vercel.
- Enable leaked-password protection in Supabase Auth settings; the Supabase security advisor currently reports this setting as disabled.
- Test the login, each role, checklist Realtime updates, sign-offs and A4 output before production rollout.
- The coordinator A4 print mode is locked to the On-Site Ops Sheet. Other roles can select On-Site Ops or Master Control.
