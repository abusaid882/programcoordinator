# MIMOS Academy — Programme Control & Monitoring System

Next.js 14 (JavaScript), Tailwind CSS, Supabase PostgreSQL.

## Local development
1. Copy `.env.example` to `.env.local`.
2. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
3. Run `supabase/schema.sql` in the Supabase SQL Editor.
4. Run `npm install` and `npm run dev`.

## Deployment
Push this repository to GitHub and import it into Vercel. Configure the two environment variables above in Vercel, then deploy.

## Important security note
The role selector is a UI convenience and does not establish identity. The supplied RLS policies require Supabase Auth but currently grant all authenticated users access to both tables. Before production use with confidential commercial data, implement real authentication, trusted role claims, and column/table-level access controls or separate restricted views/RPCs. Do not expose the anon key as a service-role key.
