-- "Verified and actionable" means: a current dated window (or documented rolling admission), recorded evidence,
-- and an official application link that is not known to be broken. Idempotent; safe to re-run.
begin;

-- 1. Application window: rolling admission is an explicit, evidenced fact, never the absence of a deadline.
alter table public.opportunities
  add column if not exists rolling_admission boolean not null default false,
  add column if not exists application_url_status smallint check (application_url_status between 100 and 599),
  add column if not exists application_url_checked_at timestamptz;

alter table public.opportunities drop constraint if exists opportunities_rolling_has_no_deadline;
alter table public.opportunities add constraint opportunities_rolling_has_no_deadline
  check (not rolling_admission or application_deadline is null) not valid;
alter table public.opportunities validate constraint opportunities_rolling_has_no_deadline;

-- 2. Verification guard. Every (re)verification — a row becoming verified, or a verified row getting a new
--    last_verified_at — must come from an application admin and be backed by recorded evidence for the current
--    cycle and its timing. This closes the direct SQL path used on 2026-11-25 (rows inserted as "verified" from
--    the SQL editor with no evidence). Unverifying, archiving and ordinary edits are never blocked.
create or replace function public.enforce_verification_evidence()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  ev jsonb;
  reverifying boolean;
begin
  if new.verification_status <> 'verified' then
    return new;
  end if;
  reverifying := tg_op = 'INSERT'
    or old.verification_status is distinct from 'verified'
    or new.last_verified_at is distinct from old.last_verified_at;
  if not reverifying then
    return new;
  end if;
  if new.is_sample then
    return new; -- fictional dev/staging seed data only; never public (views and reminders exclude samples)
  end if;
  -- Test fixtures only (scripts/db-test.sh on a scratch database). Never set this on a real project; a superuser
  -- who wants to skip the guard has to opt in explicitly per session, which an import script cannot do by accident.
  if current_setting('opportunityos.test_fixtures', true) = 'on' then
    return new;
  end if;
  if not coalesce(public.is_admin(), false) then
    raise exception 'Only an OpportunityOS admin can verify a listing (use /admin after comparing it with the official page)'
      using errcode = 'insufficient_privilege';
  end if;
  if new.application_deadline is null and not new.rolling_admission then
    raise exception 'A verified listing needs a current application deadline or documented rolling admission'
      using errcode = 'check_violation';
  end if;
  select source_evidence into ev from public.opportunity_admin where opportunity_id = new.id;
  if ev is null or not (ev ? 'current_cycle') then
    raise exception 'Record current_cycle evidence (quote + official URL) before verifying'
      using errcode = 'check_violation';
  end if;
  if new.application_deadline is not null and not (ev ? 'application_deadline' or ev ? 'dates') then
    raise exception 'Record application_deadline evidence before verifying'
      using errcode = 'check_violation';
  end if;
  if new.rolling_admission and not (ev ? 'rolling') then
    raise exception 'Record rolling evidence before marking rolling admission'
      using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

revoke all on function public.enforce_verification_evidence() from public;

drop trigger if exists opportunities_verification_evidence on public.opportunities;
create trigger opportunities_verification_evidence
  before insert or update on public.opportunities
  for each row execute function public.enforce_verification_evidence();

-- 3. Public directory: only listings a student can act on (open/upcoming dated window or documented rolling
--    admission), checked within 30 days, with no known-broken official link. New columns are appended.
create or replace view public.public_opportunities
with (security_barrier = true) as
select
  id, title, organization, description, application_url, source_url,
  opportunity_type, interests, min_age, max_age, min_grade, max_grade,
  schedule_period, location_name, location_city, location_state, work_mode,
  is_paid, compensation_description, application_open_date,
  application_deadline, program_start_date, program_end_date,
  last_verified_at, cost_status, cost_min, cost_max, cost_description, allowed_schools,
  rolling_admission
from public.opportunities
where verification_status = 'verified'
  and archived_at is null
  and is_sample = false
  and (last_verified_at at time zone 'America/New_York')::date >=
      (now() at time zone 'America/New_York')::date - 30
  and (
    application_deadline >= (now() at time zone 'America/New_York')::date
    or (application_deadline is null and rolling_admission)
  )
  and (program_end_date is null or program_end_date >= (now() at time zone 'America/New_York')::date)
  and (application_url_status is null or application_url_status not in (404, 410));

revoke all on public.public_opportunities from public;
grant select on public.public_opportunities to anon, authenticated;

-- 4. Imports carry the rolling flag (drafts stay unverified; the guard applies when an admin verifies).
create or replace function public.import_opportunity_draft(p_listing jsonb, p_batch text, p_evidence jsonb)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  listing_id uuid;
begin
  if not coalesce(public.is_admin(), false) then
    raise insufficient_privilege using message = 'Admin access required';
  end if;
  insert into public.opportunities (
    title, organization, description, application_url, source_url,
    source_id, opportunity_type, interests, min_age, max_age,
    age_reference_date, min_grade, max_grade, eligible_graduation_years, allowed_states,
    residency_scope, residency_notes, allowed_zips, allowed_counties, allowed_schools,
    citizenship_requirement, min_gpa, schedule_period, additional_eligibility_notes, unstructured_requirements,
    application_instructions, attested_requirements, location_name, location_city, location_state,
    location_zip, location_lat, location_lng, work_mode, is_paid,
    compensation_description, cost_status, cost_min, cost_max, cost_description,
    application_open_date, application_deadline, rolling_admission, program_start_date, program_end_date,
    created_by
  )
  select
    draft.title, draft.organization, draft.description, draft.application_url, draft.source_url,
    draft.source_id, draft.opportunity_type, draft.interests, draft.min_age, draft.max_age,
    draft.age_reference_date, draft.min_grade, draft.max_grade, draft.eligible_graduation_years, draft.allowed_states,
    draft.residency_scope, draft.residency_notes, draft.allowed_zips, draft.allowed_counties, draft.allowed_schools,
    draft.citizenship_requirement, draft.min_gpa, draft.schedule_period, draft.additional_eligibility_notes, draft.unstructured_requirements,
    draft.application_instructions, draft.attested_requirements, draft.location_name, draft.location_city, draft.location_state,
    draft.location_zip, draft.location_lat, draft.location_lng, draft.work_mode, draft.is_paid,
    draft.compensation_description, draft.cost_status, draft.cost_min, draft.cost_max, draft.cost_description,
    draft.application_open_date, draft.application_deadline, coalesce(draft.rolling_admission, false), draft.program_start_date, draft.program_end_date,
    auth.uid()
  from jsonb_populate_record(null::public.opportunities, p_listing) as draft
  returning id into listing_id;

  insert into public.opportunity_admin (opportunity_id, import_batch, source_evidence)
  values (listing_id, p_batch, p_evidence);
  return listing_id;
end;
$$;

revoke all on function public.import_opportunity_draft(jsonb, text, jsonb) from public;
grant execute on function public.import_opportunity_draft(jsonb, text, jsonb) to authenticated;

-- 5. Re-verification queue: oldest checks first, then soonest deadlines (admin-only through RLS on the base table).
create index if not exists opportunities_reverify_idx
  on public.opportunities (last_verified_at, application_deadline)
  where verification_status = 'verified' and archived_at is null and is_sample = false;

commit;
