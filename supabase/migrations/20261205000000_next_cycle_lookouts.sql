begin;

-- Lookout metadata belongs to the reviewed opportunity. Keep archived rows and their
-- application history intact, and expose only the fields the planning page uses.
create table if not exists public.opportunity_lookouts (
  opportunity_id uuid primary key references public.opportunities(id) on delete cascade,
  program_name text not null,
  cycle_note text not null,
  confirmed boolean not null default false,
  preparation text not null,
  evidence_url text not null check (evidence_url like 'https://%')
);

alter table public.opportunity_lookouts enable row level security;
revoke all on public.opportunity_lookouts from public, anon, authenticated;

create or replace view public.next_cycle_lookouts
with (security_barrier = true) as
select o.id, l.program_name, o.organization, o.opportunity_type,
       o.application_deadline as recorded_deadline, l.cycle_note, l.confirmed,
       l.preparation, l.evidence_url
from public.opportunity_lookouts l
join public.opportunities o on o.id = l.opportunity_id
where o.verification_status = 'verified'
  and not o.is_sample
  and o.opportunity_type not in ('scholarship', 'job');

revoke all on public.next_cycle_lookouts from public, anon;
grant select on public.next_cycle_lookouts to authenticated;

insert into public.opportunity_lookouts
  (opportunity_id, program_name, cycle_note, confirmed, preparation, evidence_url)
select o.id, seed.program_name, seed.cycle_note, seed.confirmed, seed.preparation, seed.evidence_url
from (values
  ('82c36c4a-52b7-4ae3-8521-8cc5c14b8b4f'::uuid, 'Navy Science and Engineering Apprenticeship Program (SEAP)',
   'The Navy lists September 15–November 30 as the usual application window for the following summer. Confirm dates for the next cycle.',
   false, 'Identify labs you can commute to, check lab-specific eligibility, and plan your teacher recommendations.',
   'https://www.navalsteminterns.us/internships/seap/faqs/'),
  ('1b6e8d40-6bf8-4cd2-962c-6dc904dcf1ef', 'Congressional App Challenge',
   'This is an annual competition. The 2026 cycle closed in October. Check the next schedule and whether your district participates.',
   false, 'Pick a problem to solve and build a small app prototype you can demonstrate.',
   'https://www.congressionalappchallenge.us/about/'),
  ('a7f8a85f-c164-4d91-a3fe-64b2b7371d83', 'Johns Hopkins APL ASPIRE High School Internship',
   'APL runs one application session per year. The published Summer 2027 window is January 1–February 15.',
   true, 'Review the grade and on-site requirements and check whether you can commit to the summer schedule.',
   'https://www.jhuapl.edu/education/stem-outreach/aspire/internship-timeline'),
  ('a493fdf7-ae79-4539-8b1b-d2e3b1584169', 'YoungArts National Arts Competition',
   'YoungArts says the 2028 competition application opens in summer 2027.',
   true, 'Review the rules for your discipline and start assembling work samples or audition material.',
   'https://youngarts.org/apply/'),
  ('9f58e720-4912-48f4-aad0-d488122486b4', 'Regeneron Science Talent Search',
   'Society for Science says the 2028 application opens June 1, 2027 and closes in early November 2027.',
   true, 'Plan an independent research project and leave time for the research report and recommendations.',
   'https://www.societyforscience.org/regeneron-sts/frequently-asked-questions/'),
  ('27e89ba8-4a69-4808-b2c0-ba549e501bb9', 'Fairfax County Youth Leadership Program',
   'The last cycle closed in November. Check with Fairfax County in the fall for the next class and application dates.',
   false, 'Confirm the Fairfax County Public Schools junior requirement and plan one recommendation.',
   'https://www.fairfaxcounty.gov/budget/youth-leadership'),
  ('ee33b968-f525-4deb-a761-99ee2ab42d3e', 'Fleet Reserve Association Americanism Essay Contest',
   'The organizer describes this as an annual contest with a December 1 deadline. Confirm the next theme and rules.',
   false, 'Find an eligible sponsor and wait for the new essay prompt before drafting your submission.',
   'https://www.fra.org/fra/Web/Events_and_Programs/7_12th_Grade_Essay_Contest/Web/Content/Essay_Contest.aspx?hkey=707c4b42-2eb8-4992-9d57-31b8bd14c68a')
) as seed(id, program_name, cycle_note, confirmed, preparation, evidence_url)
join public.opportunities o on o.id = seed.id
where o.verification_status = 'verified'
  and not o.is_sample
  and o.opportunity_type not in ('scholarship', 'job')
on conflict (opportunity_id) do nothing;

commit;
