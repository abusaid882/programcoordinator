-- MIMOS Academy Programme Control & Monitoring System
-- Run this complete script in Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.programmes (
  id uuid primary key default gen_random_uuid(),
  prog_code text unique not null,
  client_name text not null,
  programme_title text not null,
  start_date date not null,
  end_date date not null,
  start_time time not null default '09:00',
  end_time time not null default '17:00',
  duration_days integer generated always as ((end_date - start_date) + 1) stored,
  venue_room text,
  venue_address text,
  delivery_mode text not null default 'Physical' check (delivery_mode in ('Physical','Online','Hybrid')),
  status text not null default 'Pending' check (status in ('Confirmed','Pending','Postponed','Completed')),
  lead_trainer text,
  backup_trainer text,
  coordinator_name text,
  coordinator_phone text,
  total_pax integer default 0 check (total_pax >= 0),
  slide_language text default 'English',
  presentation_language text default 'Dwi Bahasa',
  whatsapp_group_link text,
  wifi_ssid text,
  wifi_password text,
  contacts jsonb not null default '[]'::jsonb check (jsonb_typeof(contacts) = 'array'),
  quotation_no text,
  po_no text,
  contract_value numeric(12,2) not null default 0,
  is_sst_applicable boolean not null default true,
  sst_amount numeric(12,2) generated always as (case when is_sst_applicable then round(contract_value * 0.08, 2) else 0 end) stored,
  total_amount numeric(12,2) generated always as (contract_value + (case when is_sst_applicable then round(contract_value * 0.08, 2) else 0 end)) stored,
  invoice_no text,
  invoice_date date,
  payment_due date,
  quotation_approved boolean not null default false,
  po_received boolean not null default false,
  is_hrdc_grant boolean not null default false,
  invoice_issued boolean not null default false,
  payment_received boolean not null default false,
  do_required boolean not null default false,
  notes_and_risks text,
  prepared_by text,
  prepared_at timestamptz,
  reviewed_by text,
  reviewed_at timestamptz,
  finance_verified_by text,
  finance_verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint valid_programme_dates check (end_date >= start_date),
  constraint nonnegative_contract_value check (contract_value >= 0)
);

create table if not exists public.programme_checklists (
  id uuid primary key default gen_random_uuid(),
  programme_id uuid not null references public.programmes(id) on delete cascade,
  phase text not null,
  item_label text not null,
  is_applicable boolean not null default true,
  is_completed boolean not null default false,
  item_note text,
  completed_by text,
  completed_at timestamptz,
  sort_order integer not null default 0
);
create index if not exists programme_dates_idx on public.programmes(start_date);
create index if not exists checklist_programme_idx on public.programme_checklists(programme_id, sort_order);

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;
drop trigger if exists programmes_updated_at on public.programmes;
create trigger programmes_updated_at before update on public.programmes
for each row execute function public.set_updated_at();

create or replace function public.generate_programme_checklists()
returns trigger language plpgsql security definer set search_path = public as $$
declare online_mode boolean := (new.delivery_mode = 'Online');
begin
  insert into public.programme_checklists(programme_id,phase,item_label,is_applicable,sort_order) values
  (new.id,'T7_PARTICIPANTS','Participant list received',true,10),
  (new.id,'T7_PARTICIPANTS','Attendance form / QR ready',true,20),
  (new.id,'T7_PARTICIPANTS','Name tags ready',not online_mode,30),
  (new.id,'T7_PARTICIPANTS','Joining info + WA group sent',true,40),
  (new.id,'T7_PARTICIPANTS','Reminder sent (T-3, T-1)',true,50),
  (new.id,'T7_PARTICIPANTS','Dietary needs collected',not online_mode,60),
  (new.id,'T7_PARTICIPANTS','Email Reminder for Internal',true,70),
  (new.id,'T7_MATERIALS','Trainer slides finalised',true,110),
  (new.id,'T7_MATERIALS','Participant slides / handouts',true,120),
  (new.id,'T7_MATERIALS','Exercises & assessment ready',true,130),
  (new.id,'T7_MATERIALS','Evaluation form ready',true,140),
  (new.id,'T7_MATERIALS','Certificates prepared (Hard / Soft Copy)',true,150),
  (new.id,'T7_MATERIALS','Trainer briefed & contactable',true,160),
  (new.id,'T7_MATERIALS','Travel / stay / claim arranged',not online_mode,170),
  (new.id,'T7_MATERIALS','Chocolate',not online_mode,180),
  (new.id,'T7_MATERIALS','A4 paper & Marker Pen',not online_mode,190),
  (new.id,'T1_VENUE','Venue & room confirmed',true,210),
  (new.id,'T1_VENUE','Parking info + visitor pass',not online_mode,220),
  (new.id,'T1_VENUE','Security clearance (if any)',not online_mode,230),
  (new.id,'T1_VENUE','Projector, HDMI, audio, internet tested',not online_mode,240),
  (new.id,'T1_VENUE','Meals: breakfast, breaks, lunch',not online_mode,250),
  (new.id,'T1_VENUE','Bunting / signage / photos (if required)',not online_mode,260),
  (new.id,'T1_VENUE','Welcome Note (Printed)',not online_mode,270),
  (new.id,'T1_VENUE','Safety video to play',not online_mode,280),
  (new.id,'DURING_OPS','Attendance captured (each day)',true,410),
  (new.id,'DURING_OPS','Photos taken (Upload to Telegram)',true,420),
  (new.id,'DURING_OPS','Evaluation forms collected',true,430),
  (new.id,'DURING_OPS','Issues logged / trainer report',true,440),
  (new.id,'AFTER_T7','Attendance finalised',true,510),
  (new.id,'AFTER_T7','Certificates issued',true,520),
  (new.id,'AFTER_T7','DO signed by client',true,530),
  (new.id,'AFTER_T7','Invoice submitted',true,540),
  (new.id,'AFTER_T7','Payment follow-up scheduled',true,550),
  (new.id,'AFTER_T7','Photos archived',true,560),
  (new.id,'AFTER_T7','Programme report done',true,570);
  if new.is_hrdc_grant then
    insert into public.programme_checklists(programme_id,phase,item_label,is_applicable,sort_order) values
    (new.id,'HRDC_COMPLIANCE','HRDC Grant ID approved',true,310),
    (new.id,'HRDC_COMPLIANCE','Trainer TTT certificate verified',true,320),
    (new.id,'HRDC_COMPLIANCE','JD14 official attendance log prepared',true,330);
  end if;
  return new;
end; $$;
drop trigger if exists after_programme_insert on public.programmes;
create trigger after_programme_insert after insert on public.programmes
for each row execute function public.generate_programme_checklists();

-- Role-based access must be enforced by Supabase Auth/RLS in a live deployment.
-- The UI role switcher is a convenience/display mode, not an authentication boundary.
-- Enable RLS with authenticated policies once real user identities and role claims are configured.
alter table public.programmes enable row level security;
alter table public.programme_checklists enable row level security;
drop policy if exists "Authenticated users can manage programmes" on public.programmes;
create policy "Authenticated users can manage programmes" on public.programmes
for all to authenticated using (true) with check (true);
drop policy if exists "Authenticated users can manage checklists" on public.programme_checklists;
create policy "Authenticated users can manage checklists" on public.programme_checklists
for all to authenticated using (true) with check (true);

-- Initial programme record. The trigger generates all applicable checklist rows.
insert into public.programmes (
  prog_code,client_name,programme_title,start_date,end_date,venue_room,venue_address,
  delivery_mode,status,lead_trainer,backup_trainer,coordinator_name,coordinator_phone,
  total_pax,contract_value,notes_and_risks,contacts
) values (
  'MA-2611-UZMA01','UZMA Berhad','AI System Thinking (TBC)','2026-11-30','2026-12-01',
  'MIMOS HQ, Seminar Room','MIMOS Bukit Jalil','Physical','Pending','Cikgu Suhairi','Abu Said',
  'Safuan (Protégé)','016-9173740',25,21000.00,
  E'• Visitor pass required; campus parking.\n• Confirm client PIC, pax, PO, venue room.',
  '[{"role":"Client PIC","name":"","position":"","mobile":"","email":""},{"role":"Client Emergency","name":"","position":"","mobile":"","email":""},{"role":"Venue PIC","name":"","position":"","mobile":"","email":""},{"role":"Lead Trainer (On-site)","name":"","position":"","mobile":"","email":""},{"role":"Backup Trainer","name":"","position":"","mobile":"","email":""}]'::jsonb
) on conflict (prog_code) do nothing;