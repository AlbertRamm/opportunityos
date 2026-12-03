-- Verification guard + actionable public view (migration 20261202000000). Runs WITHOUT test-fixture mode.
\set ON_ERROR_STOP on
reset opportunityos.test_fixtures;
create or replace function pg_temp.check(name text, ok boolean) returns void language plpgsql as $$
begin if ok is not true then raise exception 'FAIL: %', name; end if; raise notice 'ok   - %', name; end $$;
create or replace function pg_temp.as_user(uid uuid) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claim.sub', coalesce(uid::text, ''), false);
  execute case when uid is null then 'reset role' else 'set role authenticated' end;
end $$;
-- true when the statement fails with the guard's error
create or replace function pg_temp.refused(stmt text) returns boolean language plpgsql as $$
begin execute stmt; return false;
exception when insufficient_privilege or check_violation then return true; end $$;

reset role;
insert into auth.users (id, email) values ('aaaaaaaa-1111-0000-0000-000000000001', 'guard-admin@example.org') on conflict do nothing;
insert into public.admins (user_id) values ('aaaaaaaa-1111-0000-0000-000000000001') on conflict do nothing;

-- 1. The 2026-11-25 pattern: a direct SQL insert of a verified listing (no admin session, no evidence).
select pg_temp.check('direct SQL insert of a verified listing is refused', pg_temp.refused($q$
  insert into public.opportunities (title, organization, opportunity_type, application_url, source_url, verification_status, last_verified_at)
  values ('Bypass', 'Org', 'other', 'https://example.gov/a', 'https://example.gov/s', 'verified', now())$q$));

-- 2. A draft can be created directly (imports create drafts), but not promoted from SQL.
insert into public.opportunities (id, title, organization, opportunity_type, application_url, source_url, application_deadline)
values ('bbbbbbbb-1111-0000-0000-000000000001', 'Dated', 'Org', 'internship', 'https://example.gov/a', 'https://example.gov/s',
        (now() at time zone 'America/New_York')::date + 20);
select pg_temp.check('direct SQL promotion of a draft is refused', pg_temp.refused($q$
  update public.opportunities set verification_status = 'verified', last_verified_at = now() where id = 'bbbbbbbb-1111-0000-0000-000000000001'$q$));

-- 3. Even an admin needs current-cycle and deadline evidence.
select pg_temp.as_user('aaaaaaaa-1111-0000-0000-000000000001');
select pg_temp.check('admin cannot verify without evidence', pg_temp.refused($q$
  update public.opportunities set verification_status = 'verified', last_verified_at = now() where id = 'bbbbbbbb-1111-0000-0000-000000000001'$q$));
insert into public.opportunity_admin (opportunity_id, source_evidence) values ('bbbbbbbb-1111-0000-0000-000000000001',
  '{"current_cycle":{"quote":"Applications for 2027 are open","url":"https://example.gov/s"}}');
select pg_temp.check('admin cannot verify a dated listing without deadline evidence', pg_temp.refused($q$
  update public.opportunities set verification_status = 'verified', last_verified_at = now() where id = 'bbbbbbbb-1111-0000-0000-000000000001'$q$));
update public.opportunity_admin set source_evidence = source_evidence ||
  '{"application_deadline":{"quote":"Apply by the posted date","url":"https://example.gov/s"}}' where opportunity_id = 'bbbbbbbb-1111-0000-0000-000000000001';
update public.opportunities set verification_status = 'verified', last_verified_at = now(), verified_by = auth.uid()
where id = 'bbbbbbbb-1111-0000-0000-000000000001';
select pg_temp.check('admin with evidence can verify', (select verification_status = 'verified' from public.opportunities where id = 'bbbbbbbb-1111-0000-0000-000000000001'));

-- 4. Undated listings need documented rolling admission.
insert into public.opportunities (id, title, organization, opportunity_type, application_url, source_url)
values ('bbbbbbbb-1111-0000-0000-000000000002', 'Undated', 'Org', 'volunteering', 'https://example.gov/a', 'https://example.gov/s');
insert into public.opportunity_admin (opportunity_id, source_evidence) values ('bbbbbbbb-1111-0000-0000-000000000002',
  '{"current_cycle":{"quote":"Volunteer applications accepted year-round","url":"https://example.gov/s"}}');
select pg_temp.check('undated, non-rolling listing cannot be verified', pg_temp.refused($q$
  update public.opportunities set verification_status = 'verified', last_verified_at = now() where id = 'bbbbbbbb-1111-0000-0000-000000000002'$q$));
select pg_temp.check('rolling flag without rolling evidence is refused', pg_temp.refused($q$
  update public.opportunities set rolling_admission = true, verification_status = 'verified', last_verified_at = now() where id = 'bbbbbbbb-1111-0000-0000-000000000002'$q$));
update public.opportunity_admin set source_evidence = source_evidence ||
  '{"rolling":{"quote":"Volunteer applications accepted year-round","url":"https://example.gov/s"}}' where opportunity_id = 'bbbbbbbb-1111-0000-0000-000000000002';
update public.opportunities set rolling_admission = true, verification_status = 'verified', last_verified_at = now()
where id = 'bbbbbbbb-1111-0000-0000-000000000002';
select pg_temp.check('documented rolling listing can be verified', (select verification_status = 'verified' from public.opportunities where id = 'bbbbbbbb-1111-0000-0000-000000000002'));
select pg_temp.check('rolling listing cannot also carry a deadline', pg_temp.refused($q$
  update public.opportunities set application_deadline = current_date + 5 where id = 'bbbbbbbb-1111-0000-0000-000000000002'$q$) or
  exists (select 1 from public.opportunities where id = 'bbbbbbbb-1111-0000-0000-000000000002' and application_deadline is null));

-- 4b. The atomic importer keeps the rolling flag and creates an unverified draft.
select pg_temp.as_user('aaaaaaaa-1111-0000-0000-000000000001');
select public.import_opportunity_draft(
    '{"title":"Imported rolling","organization":"Org","description":"","interests":[],"eligible_graduation_years":[],"allowed_states":[],"residency_scope":"unknown","allowed_zips":[],"allowed_counties":[],"allowed_schools":[],"unstructured_requirements":[],"application_instructions":[],"attested_requirements":[],"cost_status":"unknown","cost_description":"","opportunity_type":"volunteering","application_url":"https://example.gov/a","source_url":"https://example.gov/s","rolling_admission":true}',
    'test-batch', '{"rolling":{"quote":"Applications accepted on a rolling basis","url":"https://example.gov/s"}}') as imported_id \gset
select pg_temp.check('import keeps rolling_admission on an unverified draft', (select rolling_admission and verification_status = 'unverified'
  from public.opportunities where id = :'imported_id'));

-- 5. Ordinary edits, archiving and unverifying legacy rows are never blocked.
reset role;
set opportunityos.test_fixtures = 'on';
insert into public.opportunities (id, title, organization, opportunity_type, application_url, source_url, verification_status, last_verified_at)
values ('bbbbbbbb-1111-0000-0000-000000000003', 'Legacy undated', 'Org', 'other', 'https://example.gov/a', 'https://example.gov/s', 'verified', now());
reset opportunityos.test_fixtures;
update public.opportunities set description = 'edited', archived_at = null where id = 'bbbbbbbb-1111-0000-0000-000000000003';
update public.opportunities set verification_status = 'unverified' where id = 'bbbbbbbb-1111-0000-0000-000000000003';
select pg_temp.check('legacy rows can be edited and unverified', (select verification_status = 'unverified' and description = 'edited' from public.opportunities where id = 'bbbbbbbb-1111-0000-0000-000000000003'));

-- 6. Public view: dated + rolling only; undated/broken links hidden.
set opportunityos.test_fixtures = 'on';
insert into public.opportunities (id, title, organization, opportunity_type, application_url, source_url, verification_status, last_verified_at, application_deadline, application_url_status)
values ('bbbbbbbb-1111-0000-0000-000000000004', 'Broken link', 'Org', 'other', 'https://example.gov/a', 'https://example.gov/s', 'verified', now(), current_date + 30, 404),
       ('bbbbbbbb-1111-0000-0000-000000000005', 'Legacy undated 2', 'Org', 'other', 'https://example.gov/a', 'https://example.gov/s', 'verified', now(), null, null),
       ('bbbbbbbb-1111-0000-0000-000000000006', 'Bot-blocked link', 'Org', 'other', 'https://example.gov/a', 'https://example.gov/s', 'verified', now(), current_date + 30, 403);
reset opportunityos.test_fixtures;
set role anon;
select pg_temp.check('public view shows dated and rolling listings', (select count(*) = 2 from public.public_opportunities where id in ('bbbbbbbb-1111-0000-0000-000000000001', 'bbbbbbbb-1111-0000-0000-000000000002')));
select pg_temp.check('public view hides undated non-rolling listings', not exists (select 1 from public.public_opportunities where id = 'bbbbbbbb-1111-0000-0000-000000000005'));
select pg_temp.check('public view hides listings whose official link is 404', not exists (select 1 from public.public_opportunities where id = 'bbbbbbbb-1111-0000-0000-000000000004'));
select pg_temp.check('a 403 (bot-blocked) link is not treated as broken', exists (select 1 from public.public_opportunities where id = 'bbbbbbbb-1111-0000-0000-000000000006'));
select pg_temp.check('public view exposes rolling_admission', (select rolling_admission from public.public_opportunities where id = 'bbbbbbbb-1111-0000-0000-000000000002'));
reset role;
select 'PASSED actionable_windows' as result;
