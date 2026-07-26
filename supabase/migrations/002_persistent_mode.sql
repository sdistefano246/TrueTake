-- TrueTake Persistent Mode schema upgrade
create type public.reminder_intensity as enum ('gentle','supportive','persistent');

alter table public.schedules
  add column reminder_intensity public.reminder_intensity not null default 'supportive';

alter table public.dose_instances
  add column reminder_stage smallint not null default 0 check(reminder_stage between 0 and 10),
  add column reminder_sequence_completed_at timestamptz;

alter type public.dose_event_type add value if not exists 'reminder_sent' after 'due';

create table public.reminder_deliveries (
  id uuid primary key default gen_random_uuid(),
  dose_instance_id uuid not null references public.dose_instances(id) on delete cascade,
  owner_id uuid not null references public.profiles(id) on delete cascade,
  stage smallint not null check(stage between 1 and 10),
  scheduled_for timestamptz not null,
  local_notification_id text,
  delivered_at timestamptz,
  cancelled_at timestamptz,
  created_at timestamptz not null default now(),
  unique(dose_instance_id, stage)
);

alter table public.reminder_deliveries enable row level security;
create policy reminder_deliveries_owner on public.reminder_deliveries for all
  using(auth.uid()=owner_id) with check(auth.uid()=owner_id);
create policy caregiver_reminder_deliveries_read on public.reminder_deliveries for select
  using(exists(select 1 from public.caregiver_relationships cr where cr.owner_id=reminder_deliveries.owner_id and cr.caregiver_id=auth.uid() and cr.status='active' and cr.can_view_status));

comment on column public.schedules.reminder_intensity is 'Reminder plan selected by the user. Persistent mode stages multiple neutral follow-ups until the dose instance is explicitly resolved.';
comment on table public.reminder_deliveries is 'Auditable planned reminder stages. Delivery state is not proof that the user saw the reminder or took medication.';
