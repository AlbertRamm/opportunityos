begin;

-- Link each organizer-confirmed or recurring program to its existing catalog record.
insert into public.opportunity_lookouts
  (opportunity_id, program_name, cycle_note, confirmed, preparation, evidence_url)
select o.id, seed.program_name, seed.cycle_note, seed.confirmed, seed.preparation, seed.evidence_url
from (values
  ('b65f6bc3-053e-4503-b067-e65fc3f37c4b'::uuid, 'Nancy Thorp Poetry Contest',
   'Hollins runs this contest annually. The previous cycle closed October 31. Watch for the next fall deadline.',
   false, 'Revise unpublished poems and confirm the contest’s school-year and eligibility rules.',
   'https://www.hollins.edu/academics/pre-college-experiences-camps/'),
  ('0acc3d90-a4ee-4749-9989-95e4f365ffdf', 'Military Child of the Year Award',
   'Operation Homefront runs this award annually. Nominations for the last cycle closed December 1, 2026.',
   false, 'Check military-family and age requirements, and identify someone who could nominate you.',
   'https://operationhomefront.org/military-child-of-the-year/'),
  ('a7d023bd-0ad4-7068-f248-a2bf1c22c9a2', 'U.S. Naval Academy Summer Seminar',
   'The Naval Academy says Summer 2027 applications open January 5, 2027 at 9 a.m. Eastern.',
   true, 'Review requirements for rising seniors and collect your academic and activity details.',
   'https://www.usna.edu/Admissions/Programs/index.php'),
  ('565fa312-5801-44a0-0f53-f2675cb34c8e', 'U.S. Naval Academy Summer STEM',
   'The Naval Academy says Summer 2027 applications open January 5, 2027 at 9 a.m. Eastern.',
   true, 'Check the session for the grade you will enter in fall 2027 and review travel and program costs.',
   'https://www.usna.edu/Admissions/Programs/STEM.php'),
  ('0550f81c-f771-3f21-6450-d5d4573cfdfc', 'MCPS Summer RISE',
   'Montgomery County Public Schools says student registration for Summer 2027 opens in January.',
   true, 'Confirm that you will be a rising junior or senior in MCPS and can commit to the placement schedule.',
   'https://www.montgomeryschoolsmd.org/curriculum/college-career-readiness/summer-rise/'),
  ('76e98d70-869f-a7e7-a407-9399592f0ecb', 'Maryland Youth Advisory Council',
   'The state lists March 1–June 30, 2027 as the application window for the 2027–28 intake.',
   true, 'Check the age and Maryland requirements and review the two-year commitment.',
   'https://children.maryland.gov/myac/join'),
  ('3c076b6c-74c8-69d4-62db-c5ec61e08f5f', 'Maryland Zoo Teen Volunteer Program',
   'The Zoo says applications are closed and asks applicants to check back in 2027. The previous window ran from late January to early April.',
   false, 'Check the age, travel, training and shift requirements for the Baltimore program.',
   'https://www.marylandzoo.org/volunteer/teen-volunteering/'),
  ('8cd9829e-422b-ad51-e377-75ea03c7f302', 'Cherry Tree Young Writers’ Conference',
   'Washington College says the conference returns in July 2027 and plans to post details in January 2027.',
   true, 'Review the writing tracks and prepare a piece of fiction, poetry or creative nonfiction.',
   'https://www.washcoll.edu/learn-by-doing/lit-house/cherry-tree/the-cherry-tree-young-writers-conference/'),
  ('d922a289-f993-976a-05f7-0c5ab7e21000', 'University of Maryland Terrapin Music Camp',
   'The School of Music says registration for Summer 2027 opens February 1, 2027.',
   true, 'Choose your band, orchestra or choir session and check grade and instrument requirements.',
   'https://music.umd.edu/community-engagement/summer-programs/terrapin-music-camp'),
  ('02554ff8-6321-7c7a-37cc-c32146023c5b', 'Academic WorldQuest',
   'Local councils hold contests annually. National registration for qualifying teams is expected in January 2027. Local deadlines vary.',
   true, 'Find your local council, recruit a team and use the organizer’s study guide.',
   'https://worldaffairscouncils.org/what-we-do/academic-worldquest/'),
  ('eca097bf-4a1a-c919-890d-a78a9d9068fd', 'Virginia Tech C-Tech² Engineering Summer Program',
   'Virginia Tech lists March 7, 2027 as the application deadline for its June 27–July 10 session.',
   true, 'Review the engineering program’s eligibility, cost and required application materials.',
   'https://eng.vt.edu/ceed/ceed-pre-college-programs/c-tech2.html'),
  ('55597d40-d908-c0db-bdd1-f4675445e7b4', 'Virginia Tech UPWARDS TechTrek',
   'The organizer lists two 2027 sessions, June 21–July 10 and July 19–August 6. See the camp page for registration details.',
   true, 'Review the Alexandria camp’s eligibility and decide which robotics session fits your schedule.',
   'https://bricc.ece.vt.edu/briccs-outreach/UPWARDS_TechTrek_High_School_Summer_Camp.html'),
  ('14b15f7e-3196-a4e8-d654-9ec959a63853', 'National History Day',
   'The 2027 contest theme and national event are announced. Registration and qualifying contest dates vary by affiliate.',
   true, 'Find your local affiliate, choose a topic within the yearly theme and check your local entry rules.',
   'https://nhd.org/en/contest/find-local-contest/')
) as seed(id, program_name, cycle_note, confirmed, preparation, evidence_url)
join public.opportunities o on o.id = seed.id
where o.verification_status = 'verified'
  and not o.is_sample
  and o.opportunity_type not in ('scholarship', 'job')
on conflict (opportunity_id) do nothing;

commit;
