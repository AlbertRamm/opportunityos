-- Idempotent seed for official and discovery source locations. Entries remain on watch
-- until a human has reviewed the source and created a current-cycle opportunity.
insert into public.opportunity_sources
  (id, name, owner, source_url, source_role, regions, opportunity_types, notes, review_interval_days, status)
select id, name, owner, source_url, source_role, regions, opportunity_types, notes, review_interval_days, status
from jsonb_to_recordset($sources$
[
  {
    "id": "dc-does-mbsyep-portal",
    "name": "MBSYEP Program Overview & Youth Portal",
    "owner": "DC Department of Employment Services (DOES)",
    "source_url": "https://summerjobs.dc.gov/page/mbsyep",
    "source_role": "official_application_portal",
    "regions": [
      "DC"
    ],
    "opportunity_types": [
      "job",
      "summer_program"
    ],
    "notes": "DOES MBSYEP Youth Portal for District youth ages 14-24; 2026 application closed; check Dec-Mar for 2027 cycle.",
    "review_interval_days": 30,
    "status": "watch"
  },
  {
    "id": "dc-does-mbsyep",
    "name": "Mayor Marion S. Barry Summer Youth Employment Program (DOES)",
    "owner": "DC Department of Employment Services (DOES)",
    "source_url": "https://does.dc.gov/service/mayor-marion-s-barry-summer-youth-employment-program",
    "source_role": "official_program",
    "regions": [
      "DC"
    ],
    "opportunity_types": [
      "job",
      "summer_program"
    ],
    "notes": "Official DOES MBSYEP service page hosting eligibility checklist, orientation guide, and Youth/Parent Packet PDF (2026 packet cited $6.25/hr, 20 hr/wk cap for ages 14-15).",
    "review_interval_days": 30,
    "status": "watch"
  },
  {
    "id": "dc-does-hsip",
    "name": "High School Internship Program (HSIP)",
    "owner": "DC Department of Employment Services (DOES)",
    "source_url": "https://does.dc.gov/service/high-school-internship-program",
    "source_role": "official_program",
    "regions": [
      "DC"
    ],
    "opportunity_types": [
      "internship"
    ],
    "notes": "DOES HSIP for District youth ages 14-21; publishes 2026-2027 portals, packet, and timeline (Fall Oct 1-Jan 29, 2027; Spring Feb 1-May 28, 2027).",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "dcps-community-service",
    "name": "DCPS Community Service Graduation Requirement",
    "owner": "DC Public Schools (DCPS)",
    "source_url": "https://dcps.dc.gov/page/community-service",
    "source_role": "official_sponsor",
    "regions": [
      "DC"
    ],
    "opportunity_types": [
      "volunteering"
    ],
    "notes": "DCPS policy and partner guide confirming service hours earned starting summer into 9th grade count at 501(c)(3)s, schools, or government agencies.",
    "review_interval_days": 365,
    "status": "watch"
  },
  {
    "id": "dcps-volunteer-schools",
    "name": "DCPS Volunteer in Our Schools",
    "owner": "DC Public Schools (DCPS)",
    "source_url": "https://dcps.dc.gov/page/volunteer-our-schools",
    "source_role": "official_program",
    "regions": [
      "DC"
    ],
    "opportunity_types": [
      "volunteering"
    ],
    "notes": "Provides Under 18 Years Old Volunteer Application via DCPS Clearance Team plus ServeDC referral for one-time events.",
    "review_interval_days": 365,
    "status": "watch"
  },
  {
    "id": "dcpl-teens-hub",
    "name": "DC Public Library Teens Hub",
    "owner": "DC Public Library (DCPL)",
    "source_url": "https://www.dclibrary.org/find-borrow/teens",
    "source_role": "official_directory",
    "regions": [
      "DC"
    ],
    "opportunity_types": [
      "job",
      "course",
      "competition",
      "volunteering",
      "activity"
    ],
    "notes": "Official DCPL teen hub connecting to Know Your Power contest, Teen Council, Brainfuse HelpNow tutoring, and youth programming.",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "dcpl-teen-council",
    "name": "DC Public Library Teen Council",
    "owner": "DC Public Library (DCPL)",
    "source_url": "https://www.dclibrary.org/find-borrow/teens/teen-council",
    "source_role": "official_program",
    "regions": [
      "DC"
    ],
    "opportunity_types": [
      "job",
      "volunteering"
    ],
    "notes": "Paid leadership role ($17.87/hr, 12 DC members, DC residency required). 2026 deadline Jan 8 closed; check Dec-Jan for 2027.",
    "review_interval_days": 30,
    "status": "watch"
  },
  {
    "id": "dcpl-volunteering",
    "name": "Volunteer at DC Public Library",
    "owner": "DC Public Library (DCPL)",
    "source_url": "https://www.dclibrary.org/get-involved/volunteer-library",
    "source_role": "official_program",
    "regions": [
      "DC"
    ],
    "opportunity_types": [
      "volunteering"
    ],
    "notes": "Regular and periodic volunteer roles for ages 14+; online portal marked under maintenance with libraryvolunteers@dc.gov contact.",
    "review_interval_days": 30,
    "status": "watch"
  },
  {
    "id": "smithsonian-youth",
    "name": "Smithsonian Youth Programs Directory",
    "owner": "Smithsonian Institution",
    "source_url": "https://www.si.edu/learn/youth-programs",
    "source_role": "official_directory",
    "regions": [
      "DC",
      "VA"
    ],
    "opportunity_types": [
      "volunteering",
      "internship",
      "job",
      "summer_program",
      "activity"
    ],
    "notes": "Verified in browser; lists 9 DMV youth programs (Q?Crew 9-11, NMNH HS Internship rising 10-12 ages 14-19, Explainers 16+ DC/Chantilly, Teen Museum Council 14-18, Hirshhorn Teens 13-19, YTA 15+).",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "loc-families-hs-internships-blog",
    "name": "Library of Congress Minerva's Kaleidoscope: High School Internships",
    "owner": "Library of Congress",
    "source_url": "https://blogs.loc.gov/families/category/high-school-internships/",
    "source_role": "discovery_only",
    "regions": [
      "DC"
    ],
    "opportunity_types": [
      "internship",
      "volunteering"
    ],
    "notes": "Official LOC category feed publishing annual High School Summer Internship callouts; most recent visible application post is 2025 cohort.",
    "review_interval_days": 30,
    "status": "watch"
  },
  {
    "id": "nga-employment-volunteers",
    "name": "National Gallery of Art Teen Volunteers & Employment",
    "owner": "National Gallery of Art",
    "source_url": "https://www.nga.gov/employment-opportunities",
    "source_role": "official_directory",
    "regions": [
      "DC"
    ],
    "opportunity_types": [
      "volunteering"
    ],
    "notes": "Verified in browser; Teen Volunteers recruits local HS students for fall/spring terms; currently states 'We are not accepting applications at this time.'",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "usbg-jobs-internships",
    "name": "U.S. Botanic Garden Jobs and Internships",
    "owner": "U.S. Botanic Garden",
    "source_url": "https://www.usbg.gov/jobs-internships-and-contractor-opportunities",
    "source_role": "official_directory",
    "regions": [
      "DC"
    ],
    "opportunity_types": [
      "internship"
    ],
    "notes": "Lists High School and College/Graduate Internships ('closed at this time') and summer internships via Architect of the Capitol (2026 due Jan 30, 2026).",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "kennedy-center-nso-youth-fellows",
    "name": "NSO Youth Fellowship Program",
    "owner": "John F. Kennedy Center for the Performing Arts",
    "source_url": "https://www.kennedy-center.org/education/opportunities-for-artists/pre-professional-artist-training/nso-youth-fellows/",
    "source_role": "official_program",
    "regions": [
      "DC",
      "MD",
      "VA"
    ],
    "opportunity_types": [
      "activity",
      "pre_college"
    ],
    "notes": "Verified in browser; full-scholarship auditioned mentorship ($25 fee, waivers available). 2026-27 deadline Sept 13, 2026 passed; check summer 2027.",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "mcps-hs-internships",
    "name": "MCPS High School Internship Program",
    "owner": "Montgomery County Public Schools (MCPS)",
    "source_url": "https://www.montgomeryschoolsmd.org/career-readiness/plans/internships/",
    "source_role": "official_program",
    "regions": [
      "MD"
    ],
    "opportunity_types": [
      "internship",
      "volunteering"
    ],
    "notes": "Documents MCPS Internship A/B credit courses, NSS2037 Applied Educational Leadership (SSL hours), and CTE summer work-based learning.",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "mcps-virtual-summer-school",
    "name": "MCPS Virtual High School Summer School Program",
    "owner": "Montgomery County Public Schools (MCPS)",
    "source_url": "https://www.montgomeryschoolsmd.org/departments/extendedhours/summerschool/central-high-school-summer-school-program/",
    "source_role": "official_program",
    "regions": [
      "MD"
    ],
    "opportunity_types": [
      "summer_program",
      "course"
    ],
    "notes": "Virtual (Zoom + Canvas) summer courses including rising 9th-grade options; non-MCPS county residents open May 1; tuition applies.",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "mcps-blake-internship-leads",
    "name": "MCPS Blake HS Internship Leads Directory",
    "owner": "Montgomery County Public Schools (MCPS)",
    "source_url": "https://www.montgomeryschoolsmd.org/schools/blakehs/signature/internship_leads/",
    "source_role": "discovery_only",
    "regions": [
      "MD",
      "DC"
    ],
    "opportunity_types": [
      "internship",
      "volunteering",
      "job"
    ],
    "notes": "Discovery-only regional leads list (Montgomery Volunteer Center 600+ agencies, TeenWorks, OHR Internships, Circuit Court, NIH/Federal SVSP).",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "montgomery-parks-volunteer-types",
    "name": "Montgomery Parks Student & SSL Volunteering",
    "owner": "Montgomery Parks (M-NCPPC)",
    "source_url": "https://montgomeryparks.org/support/volunteer/volunteer-type/",
    "source_role": "official_directory",
    "regions": [
      "MD"
    ],
    "opportunity_types": [
      "volunteering"
    ],
    "notes": "Routes to Student Service Learning (SSL), Watershed Cleanups, Trail Volunteers, Weed Warriors, and online volunteer portal.",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "montgomery-parks-meadowside-volunteer",
    "name": "Meadowside Nature Center Volunteers & Students",
    "owner": "Montgomery Parks (M-NCPPC)",
    "source_url": "https://montgomeryparks.org/parks-and-trails/rock-creek-regional-park/meadowside-nature-center/volunteers/",
    "source_role": "official_program",
    "regions": [
      "MD"
    ],
    "opportunity_types": [
      "volunteering",
      "internship"
    ],
    "notes": "Approved MCPS SSL host agency offering short/long-term nature center volunteer positions and Eagle Scout projects.",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "montgomery-parks-internships",
    "name": "Montgomery Parks High School & Special Internships",
    "owner": "Montgomery Parks (M-NCPPC)",
    "source_url": "https://montgomeryparks.org/about/employment/internship-programs/",
    "source_role": "official_program",
    "regions": [
      "MD"
    ],
    "opportunity_types": [
      "internship",
      "job"
    ],
    "notes": "Lower section documents MCPS Summer RISE (rising 11-12), Conservation Corps (17-24), and T.E.E.N.S (paid stipend, 16+, check April 2027).",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "pg-parks-teen-programs",
    "name": "Prince George's Parks Teen & Pre-Teen Programs",
    "owner": "Prince George's County Parks & Recreation (M-NCPPC)",
    "source_url": "https://www.pgparks.com/things-to-do/teen_preteen_programs",
    "source_role": "official_program",
    "regions": [
      "MD"
    ],
    "opportunity_types": [
      "summer_program",
      "apprenticeship",
      "volunteering",
      "activity"
    ],
    "notes": "FREE Youth ID (6-17), Teen Nights (Dec 11, 2026), Summer Playtime, SSL, YAC, ARTrepreneur (13-18, $150), and Shakespeare in the Parks Apprenticeship (16+, paid, due Mar 1, 2027).",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "pg-parks-volunteer",
    "name": "Prince George's Parks Volunteer Opportunities",
    "owner": "Prince George's County Parks & Recreation (M-NCPPC)",
    "source_url": "https://www.pgparks.com/get-involved/volunteer-opportunities",
    "source_role": "official_program",
    "regions": [
      "MD"
    ],
    "opportunity_types": [
      "volunteering",
      "summer_program"
    ],
    "notes": "Covers PGCPS SSL, Summer Opportunities, Weed Warriors, and Park Police Community Volunteer Academy; excludes court-ordered hours.",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "pgcmls-volunteer",
    "name": "Volunteer at Prince George's County Memorial Library System",
    "owner": "Prince George's County Memorial Library System (PGCMLS)",
    "source_url": "https://www.pgcmls.info/volunteer",
    "source_role": "official_program",
    "regions": [
      "MD"
    ],
    "opportunity_types": [
      "volunteering"
    ],
    "notes": "Branch volunteering and SSL hours; directs applicants to contact local branches for current openings.",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "pgcmls-tag",
    "name": "PGCMLS Teen Action Groups (TAG)",
    "owner": "Prince George's County Memorial Library System (PGCMLS)",
    "source_url": "https://www.pgcmls.info/tag",
    "source_role": "official_program",
    "regions": [
      "MD"
    ],
    "opportunity_types": [
      "volunteering",
      "activity"
    ],
    "notes": "Monthly branch meetings focused on teen library services and community projects; every meeting counts for SSL hours.",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "alexandria-syep",
    "name": "City of Alexandria Summer Youth Employment Program (SYEP)",
    "owner": "City of Alexandria",
    "source_url": "https://www.alexandriava.gov/workforce-development/summer-youth-employment-program-syep",
    "source_role": "official_program",
    "regions": [
      "VA"
    ],
    "opportunity_types": [
      "job",
      "summer_program"
    ],
    "notes": "LIVE 2027 cycle: page updated Nov 19, 2026 states 'Get ready to apply for SYEP 2027! Youth applications open Wednesday, December 16 at 7 p.m.'",
    "review_interval_days": 30,
    "status": "watch"
  },
  {
    "id": "acps-career-volunteer",
    "name": "ACPS Career-Related Experience & Volunteer Opportunities",
    "owner": "Alexandria City Public Schools (ACPS)",
    "source_url": "https://achs.acps.k12.va.us/student-services/college-and-career-center/career-related-experience-volunteer-opportunities",
    "source_role": "discovery_only",
    "regions": [
      "VA"
    ],
    "opportunity_types": [
      "volunteering",
      "internship",
      "competition"
    ],
    "notes": "Highlights Volunteer Alexandria (6+), Idealist, Cooperative Education, and CTSOs (DECA, FBLA, HOSA, FCCLA, SkillsUSA); internal database requires ACPS login.",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "arlington-for-arlingteens",
    "name": "For Arlingteens",
    "owner": "Arlington County Government",
    "source_url": "https://www.arlingtonva.us/Arlingteens/For-Arlingteens",
    "source_role": "official_directory",
    "regions": [
      "VA"
    ],
    "opportunity_types": [
      "job",
      "internship",
      "volunteering",
      "activity"
    ],
    "notes": "Arlington County youth portal with active Dec 2026 teen events (Red Cross Babysitting Dec 5, Teen Takeover Dec 12, Basketball Dec 18) and county teen programs.",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "arlington-library-teen-volunteers",
    "name": "Arlington Public Library Teen Volunteers",
    "owner": "Arlington Public Library",
    "source_url": "https://library.arlingtonva.us/support-your-library/volunteer-opportunities/teen-volunteers/",
    "source_role": "official_program",
    "regions": [
      "VA"
    ],
    "opportunity_types": [
      "volunteering"
    ],
    "notes": "Ongoing and intermittent teen library volunteer roles and Senior Experience; links directly to live Teen Volunteer Openings.",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "volunteer-arlington-youth",
    "name": "Volunteer Arlington Youth & Families",
    "owner": "Volunteer Arlington",
    "source_url": "https://volunteerarlington.org/volunteers/youth-families/",
    "source_role": "official_directory",
    "regions": [
      "VA"
    ],
    "opportunity_types": [
      "volunteering",
      "activity"
    ],
    "notes": "Verified in browser; connects youth to Family Friendly Opportunities, Arlington County Teen Network Board, and Arlington Teen Pages.",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "aps-yorktown-enrichment",
    "name": "APS Yorktown HS Volunteer, Enrichment & Internships",
    "owner": "Arlington Public Schools (APS)",
    "source_url": "https://yhs.apsva.us/counseling/collegeandcareer-2/enrichment-opportunities/",
    "source_role": "discovery_only",
    "regions": [
      "VA",
      "DC",
      "MD"
    ],
    "opportunity_types": [
      "internship",
      "job",
      "volunteering",
      "summer_program"
    ],
    "notes": "Large school-counseling directory of Arlington County and regional internships, volunteer options, and enrichment leads; APS disclaimer notes families verify each offer.",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "fairfax-parks-volunteer",
    "name": "Fairfax County Park Authority Volunteer Portal",
    "owner": "Fairfax County Park Authority (FCPA)",
    "source_url": "https://www.fairfaxcounty.gov/parks/volunteer",
    "source_role": "official_directory",
    "regions": [
      "VA"
    ],
    "opportunity_types": [
      "volunteering"
    ],
    "notes": "Official FCPA park volunteer portal with Volunteer Program Coordinator contact; age floors sit on individual site listings.",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "fcps-volunteer-opp-3803",
    "name": "FCPS MS/HS Service Hours Opportunity (Union Mill ES)",
    "owner": "Fairfax County Public Schools (FCPS)",
    "source_url": "https://volunteer.fcps.edu/custom/501/opp_details/3803",
    "source_role": "official_program",
    "regions": [
      "VA"
    ],
    "opportunity_types": [
      "volunteering"
    ],
    "notes": "Verified in browser Angular SPA; open 08/22/2025-06/16/2027 with unlimited openings for MS/HS service hours (min age 13).",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "volunteer-fairfax-youth",
    "name": "Volunteer Fairfax Youth Service Opportunities",
    "owner": "Volunteer Fairfax",
    "source_url": "https://www.volunteerfairfax.org/individuals-groups/individuals-groups-get-involved/youth-family-volunteering/youth-service-opportunities/",
    "source_role": "discovery_only",
    "regions": [
      "VA"
    ],
    "opportunity_types": [
      "volunteering"
    ],
    "notes": "Official youth service landing page routing to VolunteerNow / Fresh Five, though copy retains 'Youth Summer Volunteer Vibes 2021' branding.",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "loudoun-prcs-teen-programs",
    "name": "Loudoun County PRCS Teen Events & Programs",
    "owner": "Loudoun County PRCS",
    "source_url": "https://www.loudoun.gov/4455/Teen-Events-Programs",
    "source_role": "official_directory",
    "regions": [
      "VA"
    ],
    "opportunity_types": [
      "volunteering",
      "activity",
      "summer_program"
    ],
    "notes": "Houses Teen Volunteer Program (ages 14-18 for community service hours), Youth Advisory Council, Battle of the Bands, and PRCS Connect.",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "loudoun-prcs-teen-orientation",
    "name": "Loudoun PRCS Teen Orientation (13-18) Signup",
    "owner": "Loudoun County PRCS",
    "source_url": "https://volunteer.loudoun.gov/acts/console.php?console_type=event_list&event_id=927&console_id=0403&cat_id=&filter_choice=hide&cal_choice=show&res_choice=&res_code=&source=undefined",
    "source_role": "official_application_portal",
    "regions": [
      "VA"
    ],
    "opportunity_types": [
      "volunteering"
    ],
    "notes": "Verified in browser; live CERVIS signup showing Dec 8 & Dec 21, 2026 virtual Teen Orientation slots with open seats.",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "cafb-student-leaders",
    "name": "Capital Area Food Bank Student Leaders Program",
    "owner": "Capital Area Food Bank",
    "source_url": "https://www.capitalareafoodbank.org/student-leaders-program/",
    "source_role": "official_program",
    "regions": [
      "DC",
      "MD",
      "VA"
    ],
    "opportunity_types": [
      "volunteering",
      "activity"
    ],
    "notes": "Open to any DMV high school freshman, sophomore, junior, or senior for one semester of bi-weekly virtual meetings and volunteer shifts.",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "anacostia-ws-education",
    "name": "Anacostia Watershed Society Education & Youth Programs",
    "owner": "Anacostia Watershed Society",
    "source_url": "https://www.anacostiaws.org/content-category/education/",
    "source_role": "official_directory",
    "regions": [
      "DC",
      "MD"
    ],
    "opportunity_types": [
      "volunteering",
      "summer_program",
      "activity"
    ],
    "notes": "Covers Mussel Power (HS data collection), Watershed Stewards Academy/SEA, and Summer River Explorers; some components are school-based.",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "horizons-greater-washington-volunteer",
    "name": "Horizons Greater Washington Volunteer Opportunities",
    "owner": "Horizons Greater Washington",
    "source_url": "https://www.horizonsgreaterwashington.org/get-involved/volunteer-opportunities/",
    "source_role": "official_program",
    "regions": [
      "DC",
      "MD"
    ],
    "opportunity_types": [
      "volunteering",
      "summer_program"
    ],
    "notes": "Summer volunteer support for K-8 students across DC & MD sites (min age 15, min 2-week commitment during 5-week summer academy).",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "kid-power-dc-volunteer",
    "name": "Kid Power DC Volunteer Opportunities",
    "owner": "Kid Power Inc.",
    "source_url": "https://www.kidpowerdc.org/volunteer/",
    "source_role": "official_program",
    "regions": [
      "DC"
    ],
    "opportunity_types": [
      "volunteering"
    ],
    "notes": "High school youth opportunities in garden builds, career readiness workshops, and events (separate 1-year mentor track requires screening).",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "layc-community-service",
    "name": "Latin American Youth Center Community Service & Internships",
    "owner": "Latin American Youth Center (LAYC)",
    "source_url": "https://www.layc-dc.org/community-service",
    "source_role": "official_program",
    "regions": [
      "DC",
      "MD"
    ],
    "opportunity_types": [
      "volunteering",
      "internship"
    ],
    "notes": "Offers community service and internship hours for high school graduation mandates; exact age/shift rules require contacting LAYC.",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "little-lights-volunteer",
    "name": "Little Lights Urban Ministries Volunteer Opportunities",
    "owner": "Little Lights Urban Ministries",
    "source_url": "https://littlelights.org/get-involved/",
    "source_role": "official_program",
    "regions": [
      "DC"
    ],
    "opportunity_types": [
      "volunteering"
    ],
    "notes": "Verified volunteer hours for afterschool tutoring (16+) and group volunteer projects in SE DC.",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "echo-teen-volunteer",
    "name": "ECHO Teen Volunteer Program",
    "owner": "Ecumenical Community Helping Others (ECHO)",
    "source_url": "https://www.echo-inc.org/get-involved/opportunities-for-teens/",
    "source_role": "official_program",
    "regions": [
      "VA"
    ],
    "opportunity_types": [
      "volunteering",
      "summer_program"
    ],
    "notes": "LIVE 2026-27 cycle: Wednesday evening shifts (ages 13-18, bimonthly SignUpGenius Aug/Oct/Dec/Feb) + Summer Backpack Program; max 2 school-year shifts/teen.",
    "review_interval_days": 60,
    "status": "watch"
  },
  {
    "id": "urban-alliance-hsip",
    "name": "Urban Alliance Paid High School Internship Program",
    "owner": "Urban Alliance",
    "source_url": "https://www.urbanalliance.org/high-school-internship-program/",
    "source_role": "official_program",
    "regions": [
      "DC",
      "MD",
      "VA"
    ],
    "opportunity_types": [
      "job",
      "internship"
    ],
    "notes": "Paid internships (up to 12 hrs/wk school year, up to 32 hrs/wk summer) + pre-employment training and mentoring; restricted to seniors.",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "urban-alliance-hs-portal",
    "name": "Urban Alliance High School Students Portal",
    "owner": "Urban Alliance",
    "source_url": "https://www.urbanalliance.org/for-young-adults/high-school-students/",
    "source_role": "official_application_portal",
    "regions": [
      "DC",
      "MD",
      "VA"
    ],
    "opportunity_types": [
      "job",
      "internship"
    ],
    "notes": "Covers both 11th Grade Workforce Readiness Program (rising juniors) and Flagship 12th-grade paid internship (up to 500 hrs at minimum wage+).",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "round-house-opportunities",
    "name": "Round House Theatre Teen Educator & Internship Opportunities",
    "owner": "Round House Theatre",
    "source_url": "https://www.roundhousetheatre.org/about/opportunities/",
    "source_role": "official_directory",
    "regions": [
      "MD"
    ],
    "opportunity_types": [
      "volunteering",
      "internship",
      "job"
    ],
    "notes": "Lists Summer & School Year Teen Educator Program (grades 9-12 classroom assistants) and Summer Theatre Education Internships (17+); Apprenticeship paused 2026-27.",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "round-house-education-internships",
    "name": "Round House Theatre Education Internships & Teen Educator",
    "owner": "Round House Theatre",
    "source_url": "https://www.roundhousetheatre.org/education/internships/",
    "source_role": "official_program",
    "regions": [
      "MD"
    ],
    "opportunity_types": [
      "internship",
      "volunteering",
      "job"
    ],
    "notes": "Details Teen Educator Program (grades 9-12 summer classroom assistants) and Summer Theatre Education Student Internships (age 18+).",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "round-house-teen-performance",
    "name": "Round House Theatre Teen Performance Company",
    "owner": "Round House Theatre",
    "source_url": "https://www.roundhousetheatre.org/education/performance-companies/teen-performance-company/",
    "source_role": "official_program",
    "regions": [
      "MD"
    ],
    "opportunity_types": [
      "activity",
      "pre_college"
    ],
    "notes": "FREE season-long theatre production program for high schoolers; 2026-27 production runs March 5-7, 2027 in Bethesda.",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "round-house-summer-camps",
    "name": "Round House Theatre Summer Camps (Grades 6-12)",
    "owner": "Round House Theatre",
    "source_url": "https://roundhousetheatre.org/education/summer-theatre-camps/grades-6-12/",
    "source_role": "official_program",
    "regions": [
      "MD"
    ],
    "opportunity_types": [
      "summer_program"
    ],
    "notes": "Summer theatre camps in Bethesda for rising grades 6-12; explicitly announces 'CAMP REGISTRATION OPENS FOR NEW CAMPERS ON DECEMBER 15.'",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "childrens-national-summer-volunteer",
    "name": "Children's National Hospital Summer Volunteer Program",
    "owner": "Children's National Hospital",
    "source_url": "https://www.childrensnational.org/make-a-difference/volunteer/summer-volunteer-program",
    "source_role": "official_program",
    "regions": [
      "DC"
    ],
    "opportunity_types": [
      "volunteering",
      "summer_program"
    ],
    "notes": "Intensive summer hospital volunteer tracks for high school students returning in fall; requires clearance/immunizations.",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "childrens-national-student-opps",
    "name": "Children's National Student Opportunities",
    "owner": "Children's National Hospital",
    "source_url": "https://www.childrensnational.org/about-us/health-equity/investing-in-the-future-of-healthcare",
    "source_role": "official_directory",
    "regions": [
      "DC"
    ],
    "opportunity_types": [
      "internship",
      "summer_program",
      "activity"
    ],
    "notes": "High school healthcare pipeline hub covering METEOR v3, Urban Alliance healthcare internships, DC CAN, and GWU D.C. HAPP.",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "inova-hs-volunteers",
    "name": "Inova Health System High School Student Volunteers",
    "owner": "Inova Health System",
    "source_url": "https://www.inova.org/our-services/inova-volunteer-services-system/students",
    "source_role": "official_program",
    "regions": [
      "VA"
    ],
    "opportunity_types": [
      "volunteering"
    ],
    "notes": "Spring/summer/fall shifts (3-4 hrs/wk) across 5 NoVA hospitals; requires 16+, immunizations, essay. Spring 2027 window closed Nov 8, 2026.",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "inova-volunteer-directory",
    "name": "Inova Health System Volunteer Opportunities Directory",
    "owner": "Inova Health System",
    "source_url": "https://www.inova.org/our-services/volunteer-opportunities-inova",
    "source_role": "official_directory",
    "regions": [
      "VA"
    ],
    "opportunity_types": [
      "volunteering"
    ],
    "notes": "System-wide volunteer directory routing to Fairfax, Fair Oaks, Alexandria, Loudoun, and Mount Vernon hospital volunteer offices.",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "uva-health-pw-junior-summer",
    "name": "UVA Health Prince William Summer Teen Patient Engagement Program",
    "owner": "UVA Health",
    "source_url": "https://www.uvahealth.com/support/volunteer/prince-william-haymarket/junior-summer-program",
    "source_role": "official_program",
    "regions": [
      "VA"
    ],
    "opportunity_types": [
      "volunteering",
      "summer_program"
    ],
    "notes": "Four 2-week summer sessions at Prince William Medical Center; requires completed 10th grade by summer, B GPA, parent meeting, and interview.",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "georgetown-lombardi-summer-volunteer",
    "name": "Georgetown Lombardi HS & Undergraduate Summer Volunteer Program",
    "owner": "Georgetown Lombardi Comprehensive Cancer Center",
    "source_url": "https://lombardi.georgetown.edu/education/summer_volunteer/",
    "source_role": "official_program",
    "regions": [
      "DC"
    ],
    "opportunity_types": [
      "volunteering",
      "research",
      "summer_program"
    ],
    "notes": "Free 8-week biomedical cancer research volunteer program; annual Feb 1-Mar 31 window (2026 closed March 31, 2026).",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "au-summer-precollege",
    "name": "American University Precollege Programs for High School Students",
    "owner": "American University (AU)",
    "source_url": "https://www.american.edu/summer/precollege/",
    "source_role": "official_directory",
    "regions": [
      "DC",
      "Remote"
    ],
    "opportunity_types": [
      "summer_program",
      "pre_college"
    ],
    "notes": "Verified in browser; lists 6 DC/online programs including FREE Summer Civics Institute, Discover the World of Communication (entering 9-12), and HS Summer Scholars.",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "howard-upward-bound",
    "name": "Howard University Upward Bound Programs",
    "owner": "Howard University School of Education",
    "source_url": "https://education.howard.edu/affiliated-programs/upward-bound-programs",
    "source_role": "official_program",
    "regions": [
      "DC"
    ],
    "opportunity_types": [
      "summer_program",
      "activity"
    ],
    "notes": "Free federal TRIO academic-year tutoring (20+ weeks) and 6-week residential Summer Academy for grades 9-11; partner-school eligibility rules apply.",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "gmu-assip",
    "name": "GMU Aspiring Scientists Summer Internship Program (ASSIP)",
    "owner": "George Mason University (GMU)",
    "source_url": "https://science.gmu.edu/assip",
    "source_role": "official_program",
    "regions": [
      "VA",
      "Remote"
    ],
    "opportunity_types": [
      "internship",
      "research",
      "summer_program"
    ],
    "notes": "LIVE 2027 cycle: 'The 2027 ASSIP Application will open on our website on Monday, December 7th, 2026 and close on Friday, February 12th, 2027.'",
    "review_interval_days": 30,
    "status": "watch"
  },
  {
    "id": "gmu-academic-camps",
    "name": "George Mason University Academic, Career, and Technical Camps",
    "owner": "George Mason University (GMU)",
    "source_url": "https://camps.gmu.edu/academic-programs/",
    "source_role": "official_directory",
    "regions": [
      "VA"
    ],
    "opportunity_types": [
      "summer_program",
      "pre_college"
    ],
    "notes": "Catalog of GMU summer STEM/AI/SMR/VALHEN academies; mixes sponsored/free academies and tuition-based camps.",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "umbc-hs-summer-programs",
    "name": "UMBC Summer Enrichment Academy: High School Summer Programs",
    "owner": "University of Maryland, Baltimore County (UMBC)",
    "source_url": "https://youthprograms.umbc.edu/summer-enrichment-academy/high-school-summer-programs/",
    "source_role": "official_program",
    "regions": [
      "MD"
    ],
    "opportunity_types": [
      "summer_program",
      "pre_college"
    ],
    "notes": "LIVE Summer 2027 Schedule posted; explicitly welcomes incoming 9th-12th grade students; outer-edge MD commute and fee-based.",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "wash-acad-sci-programs",
    "name": "Washington Academy of Sciences Local Youth STEM Directory",
    "owner": "Washington Academy of Sciences",
    "source_url": "https://www.washacadsci.org/programs/",
    "source_role": "discovery_only",
    "regions": [
      "DC",
      "MD",
      "VA"
    ],
    "opportunity_types": [
      "internship",
      "competition",
      "summer_program"
    ],
    "notes": "Discovery-only regional roundup listing NIST SHIP, Navy SEAP, STEM Ready Program, AAAS, and local STEM initiatives.",
    "review_interval_days": 365,
    "status": "watch"
  },
  {
    "id": "nist-ship",
    "name": "NIST Summer High School Internship Program (SHIP)",
    "owner": "National Institute of Standards and Technology (NIST)",
    "source_url": "https://www.nist.gov/ship",
    "source_role": "official_program",
    "regions": [
      "MD"
    ],
    "opportunity_types": [
      "internship",
      "research",
      "summer_program"
    ],
    "notes": "LIVE 2027 SHIP open: student apps due Feb 9, 2027; LORs Feb 12, 2027; program June 21-Aug 6, 2027; unpaid Gaithersburg lab research.",
    "review_interval_days": 30,
    "status": "watch"
  },
  {
    "id": "usajobs-nist-ship-2027",
    "name": "NIST SHIP Gaithersburg 2027 Application (USAJOBS)",
    "owner": "National Institute of Standards and Technology (NIST)",
    "source_url": "https://www.usajobs.gov/job/891154500",
    "source_role": "official_application_portal",
    "regions": [
      "MD"
    ],
    "opportunity_types": [
      "internship",
      "research",
      "summer_program"
    ],
    "notes": "Live USAJOBS vacancy announcement ('Accepting applications') for 2027 NIST SHIP Gaithersburg; closes Feb 9, 2027.",
    "review_interval_days": 30,
    "status": "watch"
  },
  {
    "id": "nih-nhlbi-sip",
    "name": "NIH NHLBI Summer Internship Program (SIP)",
    "owner": "NIH National Heart, Lung, and Blood Institute",
    "source_url": "https://www.nhlbi.nih.gov/grants-and-training/training-and-career-development/nhlbi-summer-internship-program",
    "source_role": "official_program",
    "regions": [
      "MD"
    ],
    "opportunity_types": [
      "internship",
      "research",
      "summer_program"
    ],
    "notes": "NHLBI intramural research in Bethesda, MD explicitly naming high school students; cross-check NIH OITE SIP page for 2027 age/18-by-Sept-30 rule.",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "onr-navy-seap",
    "name": "Office of Naval Research SEAP Program",
    "owner": "Office of Naval Research (ONR)",
    "source_url": "https://www.onr.navy.mil/education-outreach/k-12-programs/seap",
    "source_role": "official_program",
    "regions": [
      "DC",
      "MD",
      "VA",
      "National"
    ],
    "opportunity_types": [
      "internship",
      "apprenticeship",
      "research",
      "summer_program"
    ],
    "notes": "8-week paid Navy lab apprenticeship ($4,000/$4,500 stipend); page shows 'now open through November 30th for the Summer 2027 internship program' (note Nov 30 passed; check portal).",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "noaa-nws-student-opps",
    "name": "NOAA & National Weather Service Student Opportunities",
    "owner": "National Oceanic and Atmospheric Administration (NOAA)",
    "source_url": "https://www.noaa.gov/national-weather-service/student-opportunities",
    "source_role": "official_directory",
    "regions": [
      "National",
      "DC",
      "MD",
      "VA"
    ],
    "opportunity_types": [
      "internship",
      "volunteering",
      "job"
    ],
    "notes": "Verified in browser; covers NOAA paid internships (HS to grad) and NWS unpaid Student Volunteers training at local NWS offices.",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "aeop-internships-fellowships",
    "name": "AEOP Internships & Fellowships Portal",
    "owner": "Army Educational Outreach Program (AEOP)",
    "source_url": "https://aeopinternships-fellowships.org/",
    "source_role": "official_application_portal",
    "regions": [
      "National",
      "MD",
      "VA",
      "Remote"
    ],
    "opportunity_types": [
      "internship",
      "research"
    ],
    "notes": "Paid Army research lab STEM internships & fellowships with dedicated 'For High School Students' track.",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "nasa-grades-9-12",
    "name": "NASA Learning Resources & Challenges (Grades 9-12)",
    "owner": "NASA",
    "source_url": "https://www.nasa.gov/learning-resources/for-students-grades-9-12/",
    "source_role": "official_directory",
    "regions": [
      "National",
      "Remote"
    ],
    "opportunity_types": [
      "competition",
      "course",
      "activity"
    ],
    "notes": "Official NASA grades 9-12 hub for challenges, citizen science, and virtual STEM engagement.",
    "review_interval_days": 60,
    "status": "watch"
  },
  {
    "id": "first-robotics-frc",
    "name": "FIRST Robotics Competition (FRC)",
    "owner": "FIRST",
    "source_url": "https://www.firstinspires.org/programs/frc/",
    "source_role": "official_program",
    "regions": [
      "National",
      "DC",
      "MD",
      "VA"
    ],
    "opportunity_types": [
      "competition",
      "activity"
    ],
    "notes": "Team-based robotics competition for grades 9-12 (ages 14-18) with January game kickoff and scholarship pathways; requires team/mentor.",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "science-olympiad-rules",
    "name": "Science Olympiad Division B & C Grade Rules",
    "owner": "Science Olympiad",
    "source_url": "https://www.soinc.org/start-team/team-size-grade-levels",
    "source_role": "official_sponsor",
    "regions": [
      "National",
      "DC",
      "MD",
      "VA"
    ],
    "opportunity_types": [
      "competition"
    ],
    "notes": "Verified in browser; specifies grade eligibility, homeschool/virtual school rules, and $75 national team fee via state affiliates.",
    "review_interval_days": 365,
    "status": "watch"
  },
  {
    "id": "afa-cyberpatriot",
    "name": "AFA CyberPatriot National Youth Cyber Education Program",
    "owner": "Air & Space Forces Association (AFA)",
    "source_url": "https://www.afa.org/cyberpatriot/",
    "source_role": "official_program",
    "regions": [
      "National",
      "Remote"
    ],
    "opportunity_types": [
      "competition",
      "summer_program",
      "volunteering"
    ],
    "notes": "Covers National Youth Cyber Defense Competition (school/team coach registration), summer AFA CyberCamps, and Tech Caregiver student volunteering.",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "nhd-national-contest",
    "name": "National History Day (NHD) National Contest",
    "owner": "National History Day (NHD)",
    "source_url": "https://nhd.org/en/contest/national-contest/",
    "source_role": "official_program",
    "regions": [
      "MD",
      "National"
    ],
    "opportunity_types": [
      "competition"
    ],
    "notes": "2027 National Contest runs June 13-17, 2027 at University of Maryland, College Park; entry requires advancing through local/affiliate contests.",
    "review_interval_days": 365,
    "status": "watch"
  },
  {
    "id": "society-for-science-regeneron-sts",
    "name": "Regeneron Science Talent Search (STS)",
    "owner": "Society for Science",
    "source_url": "https://www.societyforscience.org/regeneron-sts/",
    "source_role": "official_program",
    "regions": [
      "National",
      "DC"
    ],
    "opportunity_types": [
      "competition",
      "research",
      "scholarship"
    ],
    "notes": "2027 cycle closed Nov 5, 2026 (Top 300/40 announced Jan 2027; Finals Week March 11-17, 2027 in DC); seniors only.",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "constituting-america-wtf",
    "name": "Constituting America We The Future Contest",
    "owner": "Constituting America",
    "source_url": "https://constitutingamerica.org/we-the-future-contest-categories-rules-deadlines/",
    "source_role": "official_program",
    "regions": [
      "National",
      "Remote"
    ],
    "opportunity_types": [
      "competition",
      "scholarship"
    ],
    "notes": "Multi-category civic/STEM/arts contest with scholarships; annual cycle June 1, 2026-May 31, 2027.",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "dar-essay-contests",
    "name": "DAR Patriots of the American Revolution High School Essay Contest",
    "owner": "Daughters of the American Revolution (DAR)",
    "source_url": "https://www.dar.org/outreach/education/essay-contests",
    "source_role": "official_program",
    "regions": [
      "National",
      "DC",
      "MD",
      "VA"
    ],
    "opportunity_types": [
      "competition",
      "scholarship"
    ],
    "notes": "Open to grades 9-12 via local DAR chapters (separate from Grades 5-8 contest); monetary awards at national level.",
    "review_interval_days": 365,
    "status": "watch"
  },
  {
    "id": "freedom-festival-contests",
    "name": "America's Freedom Festival Contests",
    "owner": "America's Freedom Festival",
    "source_url": "https://freedomfestival.org/contests/",
    "source_role": "official_directory",
    "regions": [
      "National",
      "Remote"
    ],
    "opportunity_types": [
      "competition"
    ],
    "notes": "Includes Speech Contest explicitly for grades 9-12 with submissions Jan 1-Mar 1, plus K-12 Essay, Art, and Video contests.",
    "review_interval_days": 365,
    "status": "watch"
  },
  {
    "id": "isb-see-hs-programs",
    "name": "Institute for Systems Biology High School Intern & STiSA Programs",
    "owner": "Institute for Systems Biology (ISB)",
    "source_url": "https://see.isbscience.org/resources/for-students/high-school-intern-program/",
    "source_role": "official_program",
    "regions": [
      "Remote"
    ],
    "opportunity_types": [
      "course",
      "activity",
      "internship"
    ],
    "notes": "Virtual Systems Thinkers in STEM Ambassadorship (STiSA) is free and remote; current application window is marked CLOSED.",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "girls-who-code-programs",
    "name": "Girls Who Code Programs Overview",
    "owner": "Girls Who Code",
    "source_url": "https://girlswhocode.com/programs",
    "source_role": "official_directory",
    "regions": [
      "Remote",
      "DC",
      "MD",
      "VA"
    ],
    "opportunity_types": [
      "course",
      "summer_program",
      "activity"
    ],
    "notes": "Covers school-year Clubs (grades 6-12) and virtual summer high school programs.",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "girls-who-code-pathways",
    "name": "Girls Who Code Pathways",
    "owner": "Girls Who Code",
    "source_url": "https://girlswhocode.com/programs/pathways",
    "source_role": "official_program",
    "regions": [
      "Remote"
    ],
    "opportunity_types": [
      "summer_program",
      "course"
    ],
    "notes": "Free virtual program across game design, data science, AI, cybersecurity, and web dev explicitly open to rising 9th-12th graders.",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "code-org-high-school",
    "name": "Code.org High School Computer Science & AI Curricula",
    "owner": "Code.org",
    "source_url": "https://code.org/en-US/curriculum/high-school",
    "source_role": "official_directory",
    "regions": [
      "Remote"
    ],
    "opportunity_types": [
      "course"
    ],
    "notes": "Free self-paced/classroom CS and AI courses for grades 9-12 (AP credit requires school enrollment).",
    "review_interval_days": 365,
    "status": "watch"
  },
  {
    "id": "harvard-cs50-ap",
    "name": "Harvard CS50 AP (2026-2027)",
    "owner": "Harvard University (CS50)",
    "source_url": "https://cs50.harvard.edu/ap/",
    "source_role": "official_program",
    "regions": [
      "Remote"
    ],
    "opportunity_types": [
      "course"
    ],
    "notes": "LIVE 2026-2027 free online CS50 AP course built exclusively for high school students; AP credit requires school arrangement.",
    "review_interval_days": 365,
    "status": "watch"
  },
  {
    "id": "khan-academy-9-10-grammar",
    "name": "Khan Academy Grammar: 9th and 10th Grade",
    "owner": "Khan Academy",
    "source_url": "https://www.khanacademy.org/ela/9th-and-10th-grade-grammar",
    "source_role": "official_program",
    "regions": [
      "Remote"
    ],
    "opportunity_types": [
      "course"
    ],
    "notes": "Verified in browser; free 9-unit self-paced ELA grammar course aligned to 9th-10th grade standards including DC.",
    "review_interval_days": 365,
    "status": "watch"
  },
  {
    "id": "khan-academy-hour-of-code",
    "name": "Khan Academy Hour of Code",
    "owner": "Khan Academy",
    "source_url": "https://www.khanacademy.org/hourofcode",
    "source_role": "official_program",
    "regions": [
      "Remote"
    ],
    "opportunity_types": [
      "course",
      "activity"
    ],
    "notes": "Verified in browser; free self-paced introductory coding tutorials in JS, HTML/CSS, and SQL.",
    "review_interval_days": 365,
    "status": "watch"
  },
  {
    "id": "dc-does-mbyli",
    "name": "Marion Barry Youth Leadership Institute (MBYLI)",
    "owner": "DC Department of Employment Services (DOES)",
    "source_url": "https://summerjobs.dc.gov/page/mbyli",
    "source_role": "official_program",
    "regions": [
      "DC"
    ],
    "opportunity_types": [
      "summer_program",
      "activity"
    ],
    "notes": "Year-round leadership training and 2026 Summer Intensive Training Program; currently notes 2026 application is closed.",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "congressional-app-challenge-rules",
    "name": "Congressional App Challenge Student Rules",
    "owner": "Internet Education Foundation / U.S. House",
    "source_url": "https://www.congressionalappchallenge.us/students/rules/",
    "source_role": "official_program",
    "regions": [
      "National",
      "DC",
      "MD",
      "VA"
    ],
    "opportunity_types": [
      "competition"
    ],
    "notes": "Annual coding competition open to individuals/teams up to 4 (no citizenship requirement, U.S. residency required); Jan 1 pre-registration.",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "schoolhouse-sat-bootcamp",
    "name": "Schoolhouse.world Free SAT Bootcamps",
    "owner": "Schoolhouse.world",
    "source_url": "https://schoolhouse.world/sat-bootcamp",
    "source_role": "official_program",
    "regions": [
      "Remote"
    ],
    "opportunity_types": [
      "course"
    ],
    "notes": "Free official SAT Math and Reading & Writing Zoom bootcamps led by certified 95th-percentile+ student tutors.",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "georgetown-summer-hs",
    "name": "Georgetown University Summer Programs for High School Students",
    "owner": "Georgetown University",
    "source_url": "https://summer.georgetown.edu/",
    "source_role": "official_directory",
    "regions": [
      "DC",
      "Remote"
    ],
    "opportunity_types": [
      "summer_program",
      "pre_college"
    ],
    "notes": "Official Georgetown pre-college portal covering residential, commuter, and online academies/credit courses; tuition-based.",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "cafb-volunteer-faqs",
    "name": "Capital Area Food Bank Volunteering FAQs",
    "owner": "Capital Area Food Bank",
    "source_url": "https://volunteer.capitalareafoodbank.org/faqs",
    "source_role": "official_program",
    "regions": [
      "DC",
      "MD",
      "VA"
    ],
    "opportunity_types": [
      "volunteering"
    ],
    "notes": "Establishes age 12+ minimum for distribution center volunteering, no age minimum in garden, and under-18 supervision rules.",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "nsa-student-programs",
    "name": "NSA Student Programs (incl. High School Work Study)",
    "owner": "National Security Agency",
    "source_url": "https://www.nsa.gov/Careers/Student-Programs/",
    "source_role": "official_directory",
    "regions": [
      "MD",
      "DC",
      "VA"
    ],
    "opportunity_types": [
      "job",
      "internship",
      "scholarship"
    ],
    "notes": "Paid opportunities from high school through doctoral; explicitly notes 'High School Work Study will be accepted starting on September 1.'",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "ut-austin-nasa-sees",
    "name": "NASA / UT Austin SEES High School Summer Intern Program",
    "owner": "UT Austin Center for Space Research / NASA",
    "source_url": "https://www.csr.utexas.edu/sees-internship/",
    "source_role": "official_program",
    "regions": [
      "Remote",
      "National"
    ],
    "opportunity_types": [
      "internship",
      "research",
      "summer_program"
    ],
    "notes": "NASA Science Activation HS research internship offering both virtual projects and UT Austin on-site tracks; 2026 cycle (due Feb 22, 2026) closed; watch Dec-Feb for 2027 cycle.",
    "review_interval_days": 30,
    "status": "watch"
  },
  {
    "id": "scholastic-art-writing-calendar",
    "name": "Scholastic Art & Writing Awards 2027 Calendar",
    "owner": "Alliance for Young Artists & Writers",
    "source_url": "https://www.artandwriting.org/awards/how-to-enter/calendar/",
    "source_role": "official_program",
    "regions": [
      "National",
      "DC",
      "MD",
      "VA"
    ],
    "opportunity_types": [
      "competition",
      "scholarship"
    ],
    "notes": "LIVE 2027 cycle: opened Oct 1, 2026; regional deadlines Dec 1, 2026-Jan 4, 2027; Regional Announcement Jan 27, 2027; National March 31, 2027.",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "technovation-challenge-get-involved",
    "name": "Technovation Girls & Challenge",
    "owner": "Technovation",
    "source_url": "https://technovationchallenge.org/get-involved/",
    "source_role": "official_program",
    "regions": [
      "Remote"
    ],
    "opportunity_types": [
      "competition",
      "course"
    ],
    "notes": "LIVE 2026-27 season: 'Student registration is open for the 2026-2027 season... open between October and March 11th, 2027'; free.",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "kode-with-klossy-camp",
    "name": "Kode With Klossy Free Summer Coding Camps",
    "owner": "Kode With Klossy",
    "source_url": "https://www.kodewithklossy.com/camp",
    "source_role": "official_program",
    "regions": [
      "Remote",
      "DC",
      "MD",
      "VA"
    ],
    "opportunity_types": [
      "summer_program",
      "course"
    ],
    "notes": "Free 2-week summer coding camps; page states 'Camp applications open for Summer 2027' (June, July, August 2027), not open yet.",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "jhu-apl-aspire",
    "name": "Johns Hopkins APL ASPIRE High School Internship",
    "owner": "Johns Hopkins University Applied Physics Laboratory",
    "source_url": "https://www.jhuapl.edu/education/stem-outreach/aspire",
    "source_role": "official_program",
    "regions": [
      "MD",
      "DC",
      "VA"
    ],
    "opportunity_types": [
      "internship",
      "research",
      "summer_program"
    ],
    "notes": "LIVE 2027 timeline: 'The 2027 ASPIRE application opens Jan. 1, 2027'; unpaid in-person STEM mentorship in Laurel, MD.",
    "review_interval_days": 30,
    "status": "watch"
  },
  {
    "id": "afac-volunteer",
    "name": "Arlington Food Assistance Center (AFAC) Volunteers",
    "owner": "Arlington Food Assistance Center (AFAC)",
    "source_url": "https://afac.org/volunteer/",
    "source_role": "official_program",
    "regions": [
      "VA"
    ],
    "opportunity_types": [
      "volunteering"
    ],
    "notes": "States 'Everyone must be 12 years old or older to volunteer' for bagging/warehouse shifts; offers individual calendar and group shifts.",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "dc-central-kitchen-volunteer",
    "name": "DC Central Kitchen Volunteer Shifts",
    "owner": "DC Central Kitchen",
    "source_url": "https://dccentralkitchen.org/volunteer/",
    "source_role": "official_program",
    "regions": [
      "DC"
    ],
    "opportunity_types": [
      "volunteering"
    ],
    "notes": "LIVE open shifts ('Volunteer shifts open - sign up today!') at Klein Center: daily 9am morning and weekday 6-8pm evening shifts.",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "a-wider-circle-volunteer",
    "name": "A Wider Circle Volunteer Opportunities (Silver Spring)",
    "owner": "A Wider Circle",
    "source_url": "https://awidercircle.org/get-involved/",
    "source_role": "official_program",
    "regions": [
      "MD",
      "DC"
    ],
    "opportunity_types": [
      "volunteering"
    ],
    "notes": "Episodic & long-term shifts Tue-Sat (10am, 1pm, 3pm) in Silver Spring, MD; guardians cosign online waiver under 18.",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "youngarts-apply",
    "name": "YoungArts National Arts Competition",
    "owner": "National YoungArts Foundation",
    "source_url": "https://youngarts.org/apply/",
    "source_role": "official_program",
    "regions": [
      "National",
      "Remote"
    ],
    "opportunity_types": [
      "competition",
      "scholarship"
    ],
    "notes": "10 artistic disciplines for ages 15-18 / grades 10-12; explicitly notes 'The 2028 YoungArts application opens Summer 2027.'",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "jfk-profile-in-courage-essay",
    "name": "JFK Profile in Courage Essay Contest",
    "owner": "John F. Kennedy Library Foundation",
    "source_url": "https://www.jfklibrary.org/learn/education/profile-in-courage-essay-contest/for-student-participants/eligibility-and-requirements",
    "source_role": "official_program",
    "regions": [
      "National"
    ],
    "opportunity_types": [
      "competition",
      "scholarship"
    ],
    "notes": "LIVE 2027 cycle: 'The contest deadline is January 11, 2027 at 11:59 PM Eastern Standard Time.' 700-1000 words, nominating teacher required.",
    "review_interval_days": 30,
    "status": "watch"
  },
  {
    "id": "invest-in-girls",
    "name": "Invest in Girls Financial Education",
    "owner": "Council for Economic Education / Invest in Girls",
    "source_url": "https://www.investingirls.org/",
    "source_role": "official_program",
    "regions": [
      "Remote",
      "National"
    ],
    "opportunity_types": [
      "course",
      "activity"
    ],
    "notes": "Partners with high schools nationwide for financial literacy and career exploration; includes student inquiry form.",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "gscnc-council",
    "name": "Girl Scouts Nation's Capital",
    "owner": "Girl Scouts Nation's Capital",
    "source_url": "https://www.gscnc.org/",
    "source_role": "official_sponsor",
    "regions": [
      "DC",
      "MD",
      "VA"
    ],
    "opportunity_types": [
      "activity",
      "summer_program",
      "volunteering"
    ],
    "notes": "Regional council serving DC, suburban MD, and Northern VA; routes to troops, solo membership, camps, and leadership/service awards.",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "nova-parks-volunteer",
    "name": "NOVA Parks Volunteer Opportunities",
    "owner": "NOVA Parks",
    "source_url": "https://www.novaparks.com/donate-volunteer",
    "source_role": "official_directory",
    "regions": [
      "VA"
    ],
    "opportunity_types": [
      "volunteering",
      "internship",
      "summer_program"
    ],
    "notes": "Durable NOVA Parks volunteer and internship routing page replacing year-locked 2025 Camp Grow CIT PDF.",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "holy-cross-health-volunteer",
    "name": "Holy Cross Health Volunteer Services",
    "owner": "Holy Cross Health",
    "source_url": "https://www.holycrosshealth.org/about-us/support-our-work/volunteer",
    "source_role": "official_directory",
    "regions": [
      "MD"
    ],
    "opportunity_types": [
      "volunteering",
      "summer_program"
    ],
    "notes": "Durable parent Volunteer Services page covering year-round & summer-only volunteering and 'Application forms for adults and high school students.'",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "gwu-precollege-canonical",
    "name": "George Washington University Pre-College Programs",
    "owner": "George Washington University (GWU)",
    "source_url": "https://summer.gwu.edu/precollege",
    "source_role": "official_program",
    "regions": [
      "DC",
      "Remote"
    ],
    "opportunity_types": [
      "summer_program",
      "pre_college"
    ],
    "notes": "Durable canonical GWU Pre-College URL replacing year-stamped pre-college-2026 URL; tuition-based.",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "nih-oite-sip-2027",
    "name": "NIH Summer Internship Program (OITE SIP 2027)",
    "owner": "National Institutes of Health (OITE)",
    "source_url": "https://www.training.nih.gov/research-training/pb/sip/",
    "source_role": "official_program",
    "regions": [
      "MD",
      "DC",
      "VA"
    ],
    "opportunity_types": [
      "internship",
      "research",
      "summer_program"
    ],
    "notes": "LIVE 2027 NIH SIP (May 10-Aug 31, 2027); explicitly eligible for graduating DMV high school seniors turning 18 by Sept 30, 2027 within 40 miles.",
    "review_interval_days": 30,
    "status": "watch"
  },
  {
    "id": "fcpl-volunteer-guide",
    "name": "Fairfax County Public Library Volunteer Guide",
    "owner": "Fairfax County Public Library (FCPL)",
    "source_url": "https://research.fairfaxcounty.gov/volunteer",
    "source_role": "official_directory",
    "regions": [
      "VA"
    ],
    "opportunity_types": [
      "volunteering"
    ],
    "notes": "Durable FCPL volunteer research guide (updated Dec 3, 2026) listing branch volunteer coordinators and volunteer portal links.",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "fcpl-teens-guide",
    "name": "Fairfax County Public Library Teen Events & Resources",
    "owner": "Fairfax County Public Library (FCPL)",
    "source_url": "https://research.fairfaxcounty.gov/teens",
    "source_role": "official_directory",
    "regions": [
      "VA"
    ],
    "opportunity_types": [
      "activity",
      "competition",
      "volunteering"
    ],
    "notes": "Official FCPL teen hub covering Teen Events & Contests (Teen Cover Art Contest) and teen services across branches.",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "montgomery-rec-teen-hub",
    "name": "Montgomery County Recreation Teen Hub (RecZone & TeenWorks)",
    "owner": "Montgomery County Recreation",
    "source_url": "https://www.montgomerycountymd.gov/montgomery-county-recreation/activities-programs/teen-hub",
    "source_role": "official_directory",
    "regions": [
      "MD"
    ],
    "opportunity_types": [
      "job",
      "activity",
      "volunteering"
    ],
    "notes": "Official Montgomery County Recreation Teen Hub featuring RecZone (high school after-school), Teens Night Out (13-18), and TeenWorks employment.",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "montgomery-rec-youth-development",
    "name": "Montgomery County Recreation Youth Development & TeenWorks",
    "owner": "Montgomery County Recreation",
    "source_url": "https://www.montgomerycountymd.gov/montgomery-county-recreation/activities-programs/youth-development",
    "source_role": "official_program",
    "regions": [
      "MD"
    ],
    "opportunity_types": [
      "job",
      "activity"
    ],
    "notes": "Details TeenWorks Employment Program (public/nonprofit paid jobs + workshops), RecZone, Soccer4Change (free), and Special Programs.",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "fairfax-ncs-teen-centers",
    "name": "Fairfax County NCS Teen Centers & Teen Nights",
    "owner": "Fairfax County Neighborhood and Community Services",
    "source_url": "https://www.fairfaxcounty.gov/neighborhood-community-services/teen-centers",
    "source_role": "official_program",
    "regions": [
      "VA"
    ],
    "opportunity_types": [
      "activity",
      "volunteering"
    ],
    "notes": "Official Fairfax County Neighborhood and Community Services directory of free/low-cost Teen Centers and Teen Nights.",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "dc-osse-dctag",
    "name": "DC Tuition Assistance Grant (DCTAG)",
    "owner": "DC Office of the State Superintendent of Education (OSSE)",
    "source_url": "https://osse.dc.gov/dctag",
    "source_role": "official_program",
    "regions": [
      "DC"
    ],
    "opportunity_types": [
      "scholarship"
    ],
    "notes": "DC OneApp tuition grant; 2026-27 window ran Feb 2-Aug 21, 2026; check Jan/Feb 2027 for 2027-28 cycle.",
    "review_interval_days": 30,
    "status": "watch"
  },
  {
    "id": "alsobrooks-senate-page",
    "name": "U.S. Senate Page Program (Sen. Alsobrooks - MD)",
    "owner": "Office of U.S. Senator Angela Alsobrooks",
    "source_url": "https://www.alsobrooks.senate.gov/services/senate-page-program/",
    "source_role": "official_program",
    "regions": [
      "MD"
    ],
    "opportunity_types": [
      "internship",
      "job"
    ],
    "notes": "Spring 2027 currently 'Not currently accepting applications'; Summer Page eligibility explicitly open to rising juniors (completed 10th grade).",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "warner-senate-page",
    "name": "U.S. Senate Page Program (Sen. Warner - VA)",
    "owner": "Office of U.S. Senator Mark Warner",
    "source_url": "https://www.warner.senate.gov/services/for-students/senate-page-program/",
    "source_role": "official_program",
    "regions": [
      "VA"
    ],
    "opportunity_types": [
      "internship",
      "job"
    ],
    "notes": "Canonical Sen. Warner Senate Page application/requirements page for Virginia students.",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "vdoe-summer-residential-governors-schools",
    "name": "Virginia Summer Residential Governor's Schools (SRGS)",
    "owner": "Virginia Department of Education",
    "source_url": "https://www.doe.virginia.gov/teaching-learning-assessment/specialized-instruction/governor-s-schools/summer-residential-governor-s-schools",
    "source_role": "official_program",
    "regions": [
      "VA"
    ],
    "opportunity_types": [
      "summer_program",
      "pre_college"
    ],
    "notes": "Publishes 2026-2027 Student Handbook and Coordinator's Handbook for free/state-funded residential summer Governor's Schools across VA.",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "exploravision-rules",
    "name": "Toshiba/NSTA ExploraVision Competition",
    "owner": "NSTA / Toshiba",
    "source_url": "https://www.exploravision.org/rules-requirements/",
    "source_role": "official_program",
    "regions": [
      "National"
    ],
    "opportunity_types": [
      "competition",
      "scholarship"
    ],
    "notes": "National STEM competition for grades K-12 (teams of 2-4 with coach); US/Canadian citizens eligible for prizes.",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "coolidge-scholarship",
    "name": "Coolidge Scholarship",
    "owner": "Calvin Coolidge Presidential Foundation",
    "source_url": "https://coolidgescholars.org/eligibility/",
    "source_role": "official_program",
    "regions": [
      "National"
    ],
    "opportunity_types": [
      "scholarship"
    ],
    "notes": "LIVE 2026-27 full-ride college scholarship strictly for current high school juniors intending to enroll fall 2028.",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "fairfax-youth-leadership",
    "name": "Fairfax County Youth Leadership Program (FCYLP)",
    "owner": "Fairfax County Government",
    "source_url": "https://www.fairfaxcounty.gov/budget/youth-leadership",
    "source_role": "official_program",
    "regions": [
      "VA"
    ],
    "opportunity_types": [
      "internship",
      "activity"
    ],
    "notes": "County leadership program & paid/unpaid summer internships for rising seniors; notes 2027-2028 class of Juniors is now CLOSED (first meeting Feb 2027).",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "pgcps-ssl",
    "name": "PGCPS Student Service-Learning (SSL)",
    "owner": "Prince George's County Public Schools (PGCPS)",
    "source_url": "https://www.pgcps.org/offices/student-services/student-service-learning",
    "source_role": "official_sponsor",
    "regions": [
      "MD"
    ],
    "opportunity_types": [
      "volunteering"
    ],
    "notes": "Official PGCPS SSL requirements, forms, community organization partner list, and independent hour approval rules.",
    "review_interval_days": 365,
    "status": "watch"
  },
  {
    "id": "aps-ctae-student-opportunities",
    "name": "APS Work-Based Learning & Student Opportunities",
    "owner": "Arlington Public Schools (APS)",
    "source_url": "https://www.apsva.us/curriculum/ctae/student-opportunities/",
    "source_role": "official_directory",
    "regions": [
      "VA"
    ],
    "opportunity_types": [
      "internship",
      "apprenticeship",
      "volunteering"
    ],
    "notes": "Covers Virginia's 12 Work-Based Learning experiences (internships, mentorship, service learning, youth apprenticeships) for APS students.",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "vfw-voice-of-democracy",
    "name": "VFW Voice of Democracy Youth Scholarship",
    "owner": "Veterans of Foreign Wars (VFW)",
    "source_url": "https://www.vfw.org/community/youth-and-education/youth-scholarships",
    "source_role": "official_program",
    "regions": [
      "National",
      "DC",
      "MD",
      "VA"
    ],
    "opportunity_types": [
      "competition",
      "scholarship"
    ],
    "notes": "Annual audio-essay scholarship ($35,000 top national award) open to grades 9-12; posts 2026-2027 entry form and theme.",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "elks-mvs-scholarship",
    "name": "Elks Most Valuable Student Scholarship",
    "owner": "Elks National Foundation",
    "source_url": "https://www.elks.org/scholars/scholarships/MVS.cfm",
    "source_role": "official_program",
    "regions": [
      "National"
    ],
    "opportunity_types": [
      "scholarship"
    ],
    "notes": "National scholarship for U.S. citizen HS seniors planning 4-year college; page confirms 'The 2027 MVS application has closed.'",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "navy-navalsteminterns-portal",
    "name": "U.S. Navy SEAP Application Portal (Naval STEM Interns)",
    "owner": "U.S. Navy / Office of Naval Research",
    "source_url": "https://www.navalsteminterns.us/internships/",
    "source_role": "official_application_portal",
    "regions": [
      "DC",
      "MD",
      "VA",
      "National"
    ],
    "opportunity_types": [
      "internship",
      "apprenticeship",
      "research"
    ],
    "notes": "Official DON laboratory application portal hosting SEAP (high school) alongside NREIP (college).",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "serve-dc-volunteerism",
    "name": "Serve DC Mayor's Office on Volunteerism and Partnerships",
    "owner": "Serve DC (DC Government)",
    "source_url": "https://communityaffairs.dc.gov/servedc",
    "source_role": "official_directory",
    "regions": [
      "DC"
    ],
    "opportunity_types": [
      "volunteering"
    ],
    "notes": "Official DC government volunteerism hub referenced by DCPS for one-time service opportunities and regional food/community volunteering.",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "md-labor-youth-apprenticeship-amp",
    "name": "Exploring Youth Apprenticeship (AMP)",
    "owner": "Maryland Department of Labor — Office of Apprenticeship",
    "source_url": "https://labor.maryland.gov/employment/appr/youthappr.shtml",
    "source_role": "official_program",
    "regions": [
      "MD"
    ],
    "opportunity_types": [
      "apprenticeship",
      "job",
      "activity"
    ],
    "notes": "Highlights 2,000+ high school students and 1,000+ employers participating in AMP since 2016 and links to apprenticeship resources.",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "md-labor-youth-apprenticeship-faqs",
    "name": "Youth Apprenticeship FAQs (MATP)",
    "owner": "Maryland Department of Labor (DLLR legacy host)",
    "source_url": "https://www.dllr.state.md.us/employment/appr/youthapprfaqs.shtml",
    "source_role": "official_program",
    "regions": [
      "MD"
    ],
    "opportunity_types": [
      "apprenticeship"
    ],
    "notes": "Covers six eligible career tracks (Environmental/Ag, Business/Finance, Construction, Health/Bio, IT, Manufacturing/Eng) and notes school systems connect candidates to employers.",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "md-labor-youth-apprenticeship-videos",
    "name": "Youth Apprenticeship Videos (County Showcases)",
    "owner": "Maryland Department of Labor — Office of Apprenticeship",
    "source_url": "https://labor.maryland.gov/employment/appr/youthapprvideos.shtml",
    "source_role": "discovery_only",
    "regions": [
      "MD"
    ],
    "opportunity_types": [
      "apprenticeship",
      "activity"
    ],
    "notes": "Embeds video overviews for Montgomery, Frederick, Howard, Baltimore, and Washington counties plus MSDE overview.",
    "review_interval_days": 365,
    "status": "watch"
  },
  {
    "id": "md-labor-maip-faqs",
    "name": "Maryland Apprenticeship Incentive Program (MAIP) FAQs",
    "owner": "Maryland Department of Labor — Office of Apprenticeship",
    "source_url": "https://labor.maryland.gov/employment/appr/appr-maip-faq.shtml",
    "source_role": "official_program",
    "regions": [
      "MD",
      "Remote"
    ],
    "opportunity_types": [
      "apprenticeship",
      "job"
    ],
    "notes": "Confirms age 16 minimum, School to Apprenticeship (STA) eligibility, remote work permission (e.g., IT), and no MD residency rule if registered with MD Labor.",
    "review_interval_days": 365,
    "status": "watch"
  },
  {
    "id": "va-doli-youth-registered-apprenticeship",
    "name": "Youth Registered Apprenticeship (YRA) at a Glance",
    "owner": "Virginia Department of Labor and Industry (DOLI)",
    "source_url": "https://doli.virginia.gov/wp-content/uploads/2024/02/Youth-Registered-Apprenticeship.pdf",
    "source_role": "official_program",
    "regions": [
      "VA"
    ],
    "opportunity_types": [
      "apprenticeship",
      "activity"
    ],
    "notes": "Defines YRA integration of high school CTE Related Technical Instruction (RTI) with continuous On-the-Job Training (OJT) and VA child labor law.",
    "review_interval_days": 365,
    "status": "watch"
  },
  {
    "id": "us-dol-apprenticeship-young-people",
    "name": "Apprenticeship for Young People & Apprenticeship Finder",
    "owner": "U.S. Department of Labor (Apprenticeship.gov)",
    "source_url": "https://www.apprenticeship.gov/educators/apprenticeship-for-young-people",
    "source_role": "official_directory",
    "regions": [
      "DC",
      "MD",
      "VA",
      "National"
    ],
    "opportunity_types": [
      "apprenticeship"
    ],
    "notes": "Outlines federal Youth Registered Apprenticeship starting at age 16, dual-enrollment alignment, pre-apprenticeships, and links to Apprenticeship Finder.",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "hcpss-apprenticeship-maryland-amp",
    "name": "HCPSS Apprenticeship Maryland Program (AMP)",
    "owner": "Howard County Public School System",
    "source_url": "https://www.hcpss.org/apprenticeships/",
    "source_role": "official_program",
    "regions": [
      "MD"
    ],
    "opportunity_types": [
      "apprenticeship",
      "job",
      "activity"
    ],
    "notes": "Details 450+ paid OJT hours, 1 year classroom instruction, March 1 deadline, and free Innovative Pathways Evening School for schedule conflicts.",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "pwc-ffm-pathways2pro",
    "name": "PWC Facilities & Fleet Management (FFM) Pathways2Pro",
    "owner": "Prince William County Government",
    "source_url": "https://www.pwcva.gov/department/facilities-fleet-management/internship-apprenticeship-program",
    "source_role": "official_program",
    "regions": [
      "VA"
    ],
    "opportunity_types": [
      "apprenticeship",
      "internship"
    ],
    "notes": "Covers FFM CareerEX 50-hour unpaid local government internship and paid skilled-trades apprenticeship ($19.41/hr starting pay eff. Feb 2026).",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "dc-doee-gzep-grip-summer",
    "name": "DC DOEE Green Zone Environmental Program (GZEP) & GRIP",
    "owner": "DC Department of Energy and Environment (DOEE)",
    "source_url": "https://doee.dc.gov/summer",
    "source_role": "official_program",
    "regions": [
      "DC"
    ],
    "opportunity_types": [
      "job",
      "internship",
      "summer_program"
    ],
    "notes": "Official DOEE summer hub for GZEP (youth/young adults ages 14–24) and Green Ready Internship Program (GRIP); 2026 Team Leader role ($18/hr, 35 hrs/wk) closed May 15, 2026.",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "nvcc-dual-enrollment-hub",
    "name": "NOVA Dual Enrollment Hub",
    "owner": "Northern Virginia Community College (NVCC)",
    "source_url": "https://www.nvcc.edu/admissions/dual-enrollment/index.html",
    "source_role": "official_program",
    "regions": [
      "VA"
    ],
    "opportunity_types": [
      "pre_college"
    ],
    "notes": "NACEP-accredited dual enrollment hub linking Contract DE, Independent DE, CCRV E-Summer Program, and ACCESS Academy.",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "nvcc-contract-dual-enrollment",
    "name": "NOVA Contract Dual Enrollment",
    "owner": "Northern Virginia Community College (NVCC)",
    "source_url": "https://www.nvcc.edu/admissions/dual-enrollment/contract.html",
    "source_role": "official_program",
    "regions": [
      "VA"
    ],
    "opportunity_types": [
      "pre_college"
    ],
    "notes": "Lists 15 participating NoVA school systems/schools where students take NOVA courses at their high school during the day without paying tuition.",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "nvcc-independent-dual-enrollment",
    "name": "NOVA Independent Dual Enrollment",
    "owner": "Northern Virginia Community College (NVCC)",
    "source_url": "https://www.nvcc.edu/admissions/dual-enrollment/independent.html",
    "source_role": "official_program",
    "regions": [
      "VA",
      "Remote"
    ],
    "opportunity_types": [
      "pre_college"
    ],
    "notes": "Details taking campus or NOVA Online classes via Form 125-207 (school) or 125-208 (homeschool); placed in UCGS; student pays tuition/fees.",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "nvcc-de-admission-placement",
    "name": "NOVA Dual Enrollment Admission & Placement Criteria",
    "owner": "Northern Virginia Community College (NVCC)",
    "source_url": "https://www.nvcc.edu/admissions/dual-enrollment/admission-placement.html",
    "source_role": "official_program",
    "regions": [
      "VA",
      "Remote"
    ],
    "opportunity_types": [
      "pre_college"
    ],
    "notes": "Specifies GPA (3.0+ transfer, 2.0+ CTE) and PSAT/SAT/ACT/VPT cutoffs, principal/parent permission, and references Underclassmen Guidance.",
    "review_interval_days": 365,
    "status": "watch"
  },
  {
    "id": "nvcc-de-course-list",
    "name": "NOVA Dual Enrollment Course List",
    "owner": "Northern Virginia Community College (NVCC)",
    "source_url": "https://www.nvcc.edu/admissions/dual-enrollment/courses.html",
    "source_role": "official_directory",
    "regions": [
      "VA"
    ],
    "opportunity_types": [
      "pre_college"
    ],
    "notes": "Lists approved CTE and Transferable DE courses (AUT, BIO, BUS, CHD, CHM, etc.) with credit values, placement criteria, and age/CPR rules.",
    "review_interval_days": 365,
    "status": "watch"
  },
  {
    "id": "nvcc-de-form-125-207",
    "name": "NOVA Independent DE Registration Form (125-207)",
    "owner": "Northern Virginia Community College (NVCC)",
    "source_url": "https://www.nvcc.edu/forms/pdf/125-207.pdf",
    "source_role": "official_application_portal",
    "regions": [
      "VA",
      "Remote"
    ],
    "opportunity_types": [
      "pre_college"
    ],
    "notes": "Official semester registration PDF submitted to dualenrollment@nvcc.edu with transcript and scores; notes payment due upon enrollment.",
    "review_interval_days": 365,
    "status": "watch"
  },
  {
    "id": "nvcc-ccrv-broad-run-hs",
    "name": "NOVA CCRV Pathway — Broad Run HS (LCPS) 2026–2027",
    "owner": "Northern Virginia Community College (NVCC)",
    "source_url": "https://www.nvcc.edu/admissions/dual-enrollment/ccrv/pathways/lcps/broad-run-hs.html",
    "source_role": "official_program",
    "regions": [
      "VA"
    ],
    "opportunity_types": [
      "pre_college",
      "course"
    ],
    "notes": "Maps 2026–2027 UCGS blocks and NOVA Online courses for Broad Run HS under College and Career Ready Virginia (CCRV).",
    "review_interval_days": 365,
    "status": "watch"
  },
  {
    "id": "vsgc-nasa-academies",
    "name": "VSGC NASA Academies Overview",
    "owner": "Virginia Space Grant Consortium (ODU)",
    "source_url": "https://vsgc.odu.edu/nasa-academies/",
    "source_role": "official_program",
    "regions": [
      "MD",
      "VA"
    ],
    "opportunity_types": [
      "pre_college"
    ],
    "notes": "Compares VSGC's three free NASA-partnered high school academies: VSCS (10th), VASTS (11th–12th), and VESSS (11th–12th).",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "vsgc-virginia-space-coast-scholars",
    "name": "Virginia Space Coast Scholars (VSCS)",
    "owner": "Virginia Space Grant Consortium (ODU)",
    "source_url": "https://vsgc.odu.edu/spacecoast/",
    "source_role": "official_application_portal",
    "regions": [
      "MD",
      "VA"
    ],
    "opportunity_types": [
      "pre_college",
      "course"
    ],
    "notes": "FREE 5-module online course on NASA Wallops/MARS missions + competitive week-long residential summer academy at NASA Wallops; open Aug 15–Oct 25.",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "vsgc-vasts",
    "name": "Virginia Aerospace Science & Technology Scholars (VASTS)",
    "owner": "Virginia Space Grant Consortium (ODU)",
    "source_url": "https://vsgc.odu.edu/vasts/",
    "source_role": "official_application_portal",
    "regions": [
      "VA"
    ],
    "opportunity_types": [
      "pre_college",
      "course"
    ],
    "notes": "FREE 6-module online course + 6-day residential academy at NASA Langley (housing at CNU) designing a crewed Mars mission; open Aug 15–Oct 25.",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "vsgc-vesss",
    "name": "Virginia Earth System Science Scholars (VESSS)",
    "owner": "Virginia Space Grant Consortium (ODU)",
    "source_url": "https://vsgc.odu.edu/vesss/",
    "source_role": "official_application_portal",
    "regions": [
      "VA"
    ],
    "opportunity_types": [
      "pre_college",
      "course"
    ],
    "notes": "FREE 7-module + capstone online climate/Earth science course + competitive week-long NASA Langley summer academy; open Aug 15–Oct 25.",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "idea-pcs-dual-enrollment-udc-care",
    "name": "IDEA PCS Dual Enrollment (UDC CARE & OSSE Consortium)",
    "owner": "IDEA Public Charter School (DC)",
    "source_url": "https://www.ideapcs.org/apps/pages/dualenrollment",
    "source_role": "official_program",
    "regions": [
      "DC"
    ],
    "opportunity_types": [
      "pre_college"
    ],
    "notes": "Documents UDC-CC's no-cost CARE Dual Enrollment Summer Program for DC high school students (rising 10th–12th) and OSSE Dual Enrollment Consortium.",
    "review_interval_days": 365,
    "status": "watch"
  },
  {
    "id": "bowie-state-summer-camps",
    "name": "Bowie State University Summer Camps",
    "owner": "Bowie State University",
    "source_url": "https://bowiestate.edu/about/administration-and-governance/division-of-administration-and-finance/conference-and-event-services/summer-camps.php",
    "source_role": "official_program",
    "regions": [
      "MD"
    ],
    "opportunity_types": [
      "summer_program",
      "activity"
    ],
    "notes": "Offers CS camps (Apple App Design, Game Dev, Cybersecurity, AI/AI Agents), CPU Camp (males 12–17), and Bulldog Football Development Camp.",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "towson-summer-youth-camps",
    "name": "Towson University 2026 Summer Youth Camps & Institutes",
    "owner": "Towson University",
    "source_url": "https://www.towson.edu/news/articles/2026/summer-camps.html",
    "source_role": "official_program",
    "regions": [
      "MD"
    ],
    "opportunity_types": [
      "summer_program",
      "pre_college",
      "activity"
    ],
    "notes": "Profiles 7 summer programs including FREE Teacher Scholars Summer Institute (rising 9–12, 1 TU credit + free lunch) and FREE Camp InSpECT (IEP/504 rising 1–10).",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "howard-county-youth-engagement",
    "name": "Howard County Youth Engagement Opportunities",
    "owner": "Howard County Government — Office of the Local Children's Board",
    "source_url": "https://www.howardcountymd.gov/office-local-childrens-board/youth-engagement-opportunities",
    "source_role": "official_directory",
    "regions": [
      "MD"
    ],
    "opportunity_types": [
      "volunteering",
      "activity"
    ],
    "notes": "Consolidates free county/nonprofit youth pathways: Workforce Development, Youth Climate Ambassador, Rec & Parks Youth Activities, and HCLS volunteering.",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "hcpss-hcasc-leadership-opportunities",
    "name": "HCASC Leadership & Volunteer Opportunities",
    "owner": "Howard County Public School System (HCPSS)",
    "source_url": "https://hcasc.hcpss.org/about/leadership-opportunities",
    "source_role": "official_directory",
    "regions": [
      "MD"
    ],
    "opportunity_types": [
      "volunteering",
      "activity"
    ],
    "notes": "Official Howard County Association of Student Councils portal hosting student leadership and volunteer opportunity listings.",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "aacvc-youth-family-volunteers",
    "name": "AACVC Youth & Family Volunteers",
    "owner": "Anne Arundel County Volunteer Center",
    "source_url": "https://www.aacvc.org/YouthFamilyVolunteers",
    "source_role": "official_directory",
    "regions": [
      "MD"
    ],
    "opportunity_types": [
      "volunteering"
    ],
    "notes": "Explains registration, age-filtered opportunity search, and onsite service-hour verification rules for Anne Arundel youth.",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "aacvc-student-opportunities",
    "name": "AACVC Student Opportunities",
    "owner": "Anne Arundel County Volunteer Center",
    "source_url": "https://www.aacvc.org/apex/StudOpp6",
    "source_role": "official_program",
    "regions": [
      "MD"
    ],
    "opportunity_types": [
      "volunteering",
      "activity"
    ],
    "notes": "Lists Board of Elections student judges (17+, registered MD voter), AACPS AVID tutoring, OBI, and Arts on Stage (Annapolis/Towson).",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "aa-county-rec-parks-volunteers",
    "name": "Anne Arundel County Recreation & Parks — Volunteers",
    "owner": "Anne Arundel County Government",
    "source_url": "https://www.aacounty.org/recreation-parks/volunteers",
    "source_role": "official_program",
    "regions": [
      "MD"
    ],
    "opportunity_types": [
      "summer_program",
      "volunteering",
      "activity"
    ],
    "notes": "Unpaid Summer Youth Volunteer Programs for entering 7th graders through age 15 (Summer 2027 opens Feb 2027), plus Trails & Historic Sites volunteering.",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "aa-county-volunteer-hub",
    "name": "Anne Arundel County Government Volunteer Hub",
    "owner": "Anne Arundel County Government",
    "source_url": "https://www.aacounty.org/services/volunteer",
    "source_role": "official_directory",
    "regions": [
      "MD"
    ],
    "opportunity_types": [
      "internship",
      "volunteering"
    ],
    "notes": "Aggregates Emergency Management Disaster Recovery (\"all ages\"), CECS, Rec & Parks, and State's Attorney student internships/volunteers.",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "fcpl-md-teen-volunteer-app",
    "name": "FCPL Teen Volunteer Application",
    "owner": "Frederick County Public Libraries",
    "source_url": "https://www.fcpl.org/participate/library-volunteer",
    "source_role": "official_application_portal",
    "regions": [
      "MD"
    ],
    "opportunity_types": [
      "volunteering"
    ],
    "notes": "Online branch volunteer application welcoming teens (11+/6th grade+); excludes court-mandated community service hours.",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "fcpl-md-teen-programs",
    "name": "FCPL Teen Programs & Career Events",
    "owner": "Frederick County Public Libraries",
    "source_url": "https://www.fcpl.org/age-group/teen",
    "source_role": "official_directory",
    "regions": [
      "MD"
    ],
    "opportunity_types": [
      "internship",
      "activity"
    ],
    "notes": "Lists free teen programs including RPG Club (grades 6–12), Open Art Space (grades 4–12), and \"How to Find the Perfect Summer Internship\" workshop.",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "fcpl-md-teen-library-council",
    "name": "FCPL Teen Library Council (C. Burr Artz)",
    "owner": "Frederick County Public Libraries",
    "source_url": "https://www.fcpl.org/events/civic-engagement-education-enjoyment/teen-library-council-50588-c-burr-artz-public-library",
    "source_role": "official_program",
    "regions": [
      "MD"
    ],
    "opportunity_types": [
      "volunteering",
      "activity"
    ],
    "notes": "Teen Library Council (ages 14–18) collaborating with teen staff on programs and displays; counts as school volunteer hours (incl. Feb 23, 2027 date).",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "ccpl-md-teen-central",
    "name": "CCPL Teen Central",
    "owner": "Charles County Public Library",
    "source_url": "https://ccplonline.org/teen-central/",
    "source_role": "official_directory",
    "regions": [
      "MD"
    ],
    "opportunity_types": [
      "volunteering",
      "activity"
    ],
    "notes": "Charles County Public Library teen hub hosting the Teen Volunteer inquiry/application link and teen study/reading resources.",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "ccps-md-amp-spotlight",
    "name": "CCPS Apprenticeship Maryland Program (AMP) Spotlight",
    "owner": "Charles County Public Schools",
    "source_url": "https://www.ccboe.com/o/elclp/article/2876556",
    "source_role": "official_program",
    "regions": [
      "MD"
    ],
    "opportunity_types": [
      "apprenticeship",
      "job",
      "activity"
    ],
    "notes": "Confirms active CCPS participation in AMP across county high schools (education assistance, meter technician, HR apprentices with CCPS/county gov).",
    "review_interval_days": 365,
    "status": "watch"
  },
  {
    "id": "takoma-park-youth-resources",
    "name": "City of Takoma Park — Youth Resources",
    "owner": "City of Takoma Park (MD)",
    "source_url": "https://takomaparkmd.gov/2506/YOUTH-RESOURCES",
    "source_role": "official_directory",
    "regions": [
      "MD"
    ],
    "opportunity_types": [
      "job"
    ],
    "notes": "Lists seasonal part-time city jobs (Lifeguard, Summer Camp positions), after-school programs (Difference Makers, Community CHEER), and community centers.",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "rockville-science-center-volunteer",
    "name": "Rockville Science Center — Volunteer & Teen Counselors",
    "owner": "Rockville Science Center",
    "source_url": "https://www.rockvillesciencecenter.org/volunteer",
    "source_role": "official_application_portal",
    "regions": [
      "MD"
    ],
    "opportunity_types": [
      "volunteering",
      "activity"
    ],
    "notes": "MCPS SSL partner recruiting teen volunteers and 9-week summer camp counselors (rolling review, notification by April 15; 5-day/week commitment).",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "habitat-metro-md-youth",
    "name": "Habitat for Humanity Metro Maryland — Youth Partners",
    "owner": "Habitat for Humanity Metro Maryland",
    "source_url": "https://habitatmm.org/get-involved/volunteer/youth.html",
    "source_role": "official_program",
    "regions": [
      "MD"
    ],
    "opportunity_types": [
      "volunteering",
      "activity"
    ],
    "notes": "Covers high school campus chapters, advocacy/fundraising packets, and Rockville ReStore volunteering for youth 14+ accompanied by a parent/guardian.",
    "review_interval_days": 365,
    "status": "watch"
  },
  {
    "id": "kid-museum-teen-volunteer",
    "name": "KID Museum — Teen Volunteer Program",
    "owner": "KID Museum (Bethesda, MD)",
    "source_url": "https://kid-museum.org/getinvolved/volunteer/",
    "source_role": "official_application_portal",
    "regions": [
      "MD"
    ],
    "opportunity_types": [
      "volunteering"
    ],
    "notes": "High school students support Sunday Open Explore in downtown Bethesda and Summer Camps via application, group interview, and onsite training.",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "arc-montgomery-county-volunteers",
    "name": "The Arc Montgomery County — Volunteer Opportunities",
    "owner": "The Arc Montgomery County",
    "source_url": "https://thearcmontgomerycounty.org/how-to-help/volunteer/overview-volunteers.html",
    "source_role": "official_program",
    "regions": [
      "MD"
    ],
    "opportunity_types": [
      "internship",
      "volunteering"
    ],
    "notes": "Offers peer engagement in \"After All\" summer/after-school program, internships, advocacy, buddy/pen pal programs, and skill sharing.",
    "review_interval_days": 365,
    "status": "watch"
  },
  {
    "id": "moco-vc-small-things-matter",
    "name": "Montgomery County Volunteer Center — Small Things Matter",
    "owner": "Montgomery County Volunteer Center (Galaxy Digital)",
    "source_url": "https://montgomerycountymd.galaxydigital.com/need/detail/?need_id=854330",
    "source_role": "official_directory",
    "regions": [
      "MD"
    ],
    "opportunity_types": [
      "volunteering"
    ],
    "notes": "Ongoing food-packing shifts in Takoma Park (201 Ethan Allen Ave; 3:30–5:30pm and 7:30–10:30am) with onsite MCPS SSL form signing.",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "meals-on-wheels-central-md-tap",
    "name": "Meals on Wheels of Central MD — Teen Ambassador Program (TAP)",
    "owner": "Meals on Wheels of Central Maryland",
    "source_url": "https://mealsonwheelsmd.org/volunteer/teen-opportunities/",
    "source_role": "official_program",
    "regions": [
      "MD"
    ],
    "opportunity_types": [
      "summer_program",
      "volunteering",
      "activity"
    ],
    "notes": "Two-week summer Mon–Fri (9am–2:30pm) meal-packing + seminars + advocacy project earning 20+ service hours and solo-volunteer eligibility.",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "md-dnr-student-internships",
    "name": "Maryland DNR — Student Internships",
    "owner": "Maryland Department of Natural Resources",
    "source_url": "https://dnr.maryland.gov/Pages/internships.aspx",
    "source_role": "official_program",
    "regions": [
      "MD"
    ],
    "opportunity_types": [
      "internship",
      "volunteering"
    ],
    "notes": "Full/part-time paid and volunteer internships across Coastal, Fisheries, and Outdoor Rec divisions; requires state app, resume, 2 recs, transcript (2.5+ GPA).",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "md-state-archives-internships",
    "name": "Maryland State Archives — Internship Program",
    "owner": "Maryland State Archives",
    "source_url": "https://msa.maryland.gov/msa/educ/html/interns.html",
    "source_role": "official_program",
    "regions": [
      "MD"
    ],
    "opportunity_types": [
      "internship"
    ],
    "notes": "Lists Year-Round Unpaid Volunteer and Academic Credit Internships alongside Summer Internship Program and records processing tracks.",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "md-state-archives-academic-volunteer",
    "name": "Maryland State Archives — Volunteer/Academic Credit App",
    "owner": "Maryland State Archives",
    "source_url": "https://msa.maryland.gov/msa/main/html/academicvolunteer.html",
    "source_role": "official_application_portal",
    "regions": [
      "MD"
    ],
    "opportunity_types": [
      "internship",
      "volunteering"
    ],
    "notes": "Sets semester deadlines (Fall Jul 1, Spring Dec 1, Summer Apr 1) requiring cover letter, Volunteer Application Form, and 2 references ≥2 months prior.",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "md-state-archives-all-interns",
    "name": "Maryland State Archives — All-Discipline Internships",
    "owner": "Maryland State Archives",
    "source_url": "https://msa.maryland.gov/msa/educ/interns/html/allinterns.html",
    "source_role": "official_program",
    "regions": [
      "MD"
    ],
    "opportunity_types": [
      "internship"
    ],
    "notes": "Encourages non-history students including computer science fields to apply with letter of intent, availability, and Volunteer Application Form.",
    "review_interval_days": 365,
    "status": "watch"
  },
  {
    "id": "lcpl-teen-volunteer-application",
    "name": "LCPL Teen Volunteer Online Application",
    "owner": "Loudoun County Public Library",
    "source_url": "https://library.loudoun.gov/Forms/Volunteer/Adult-or-Teen-Application",
    "source_role": "official_application_portal",
    "regions": [
      "VA"
    ],
    "opportunity_types": [
      "volunteering"
    ],
    "notes": "Direct LCPL Teen Volunteer Online Application on library.loudoun.gov (distinct from loudoun.gov Wave 1 domain).",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "lcpl-teens-hub",
    "name": "LCPL Teens Hub",
    "owner": "Loudoun County Public Library",
    "source_url": "https://library.loudoun.gov/teens",
    "source_role": "official_directory",
    "regions": [
      "VA"
    ],
    "opportunity_types": [
      "volunteering",
      "activity"
    ],
    "notes": "Dedicated LCPL teen resources and programming portal on library.loudoun.gov.",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "lcpl-cascades-teen-volunteer-dropin",
    "name": "LCPL Cascades — Teen Volunteer Drop-In Calendar",
    "owner": "Loudoun County Public Library",
    "source_url": "https://loudoun.libnet.info/event/17076158",
    "source_role": "official_program",
    "regions": [
      "VA"
    ],
    "opportunity_types": [
      "volunteering",
      "activity"
    ],
    "notes": "Official LibNet listing for recurring Teen Volunteer Drop-In sessions (Dec 3, 2026 & Jan 7, 2027, 6–8pm) plus D&D Club and After Hours Teen Center.",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "pwpl-student-volunteers",
    "name": "Prince William Public Libraries — Student Volunteers (13+)",
    "owner": "Prince William County Government / PWPL",
    "source_url": "https://www.pwcva.gov/department/library/volunteer-and-internship-opportunities",
    "source_role": "official_program",
    "regions": [
      "VA"
    ],
    "opportunity_types": [
      "volunteering"
    ],
    "notes": "Directs students aged 13+ to apply at their preferred PWPL branch; clarifies formal internships require enrollment in an ALA-accredited graduate program.",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "pwc-kids-teen-pathways",
    "name": "PWC Kids — Teen Pathways & Youth Advisory Council",
    "owner": "PWC Kids",
    "source_url": "https://pwckids.org/pillar/teen-pathways/",
    "source_role": "official_program",
    "regions": [
      "VA"
    ],
    "opportunity_types": [
      "internship",
      "scholarship",
      "activity"
    ],
    "notes": "Offers skilled-trades/college navigation, employer internships, training scholarships, and a Youth Advisory Council (grades 9–12; 2026–27 closed Sep 18, 2026).",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "dc-dpr-teens-programs-hub",
    "name": "DC DPR Teens Programs Hub",
    "owner": "DC Department of Parks and Recreation (DPR)",
    "source_url": "https://dpr.dc.gov/page/teens-programs",
    "source_role": "official_directory",
    "regions": [
      "DC"
    ],
    "opportunity_types": [
      "activity"
    ],
    "notes": "Overview of DPR teen programming across Aquatics (13–18), Environment (gardens/geocaching), Personal Enrichment, and Teen Sports at DC rec centers.",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "dc-dpr-teens-personal-enrichment",
    "name": "DC DPR Teens Personal Enrichment",
    "owner": "DC Department of Parks and Recreation (DPR)",
    "source_url": "https://dpr.dc.gov/page/teens-personal-enrichment",
    "source_role": "official_program",
    "regions": [
      "DC"
    ],
    "opportunity_types": [
      "activity"
    ],
    "notes": "Links to DPR Registration Portal for Supreme Teen Club, Roving Leaders, Young Men Future Leaders, and Young Ladies on the Rise.",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "dc-dpr-supreme-teen-clubs",
    "name": "DC DPR Supreme Teen Clubs",
    "owner": "DC Department of Parks and Recreation (DPR)",
    "source_url": "https://dpr.dc.gov/service/supreme-teen-clubs",
    "source_role": "official_program",
    "regions": [
      "DC"
    ],
    "opportunity_types": [
      "activity"
    ],
    "notes": "Issue-advocacy and civic dialogue clubs for DC youth across DPR centers with direct phone contact (202-671-0451).",
    "review_interval_days": 365,
    "status": "watch"
  },
  {
    "id": "nara-dc-metro-volunteering",
    "name": "National Archives DC Metro Volunteering",
    "owner": "National Archives and Records Administration (NARA)",
    "source_url": "https://www.archives.gov/careers/volunteering/dc-metro",
    "source_role": "official_program",
    "regions": [
      "DC",
      "MD"
    ],
    "opportunity_types": [
      "volunteering",
      "activity"
    ],
    "notes": "Covers volunteer roles at the National Archives Museum (DC) and College Park (MD): Special Events, K–12 Education, Gallery Spotlighting, Program Support.",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "nara-museum-dc-volunteering",
    "name": "National Archives Museum DC Volunteering",
    "owner": "National Archives and Records Administration (NARA)",
    "source_url": "https://www.archives.gov/careers/volunteering/dc-metro/dc",
    "source_role": "official_program",
    "regions": [
      "DC"
    ],
    "opportunity_types": [
      "volunteering"
    ],
    "notes": "DC museum volunteer page detailing Discovery Carts, Family Days, K–12 education support, and application launch link.",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "nara-dc-metro-volunteer-requirements",
    "name": "National Archives DC Metro Volunteer Requirements",
    "owner": "National Archives and Records Administration (NARA)",
    "source_url": "https://www.archives.gov/careers/volunteering/dc-metro/requirements.html",
    "source_role": "official_program",
    "regions": [
      "DC",
      "MD"
    ],
    "opportunity_types": [
      "volunteering"
    ],
    "notes": "Sets age 16+ floor and 100 hrs/year for 2 years commitment, explicitly granting an exception for students volunteering high hours in a shorter term.",
    "review_interval_days": 365,
    "status": "watch"
  },
  {
    "id": "nps-choh-volunteer",
    "name": "NPS C&O Canal NHP — Volunteer Opportunities",
    "owner": "U.S. National Park Service",
    "source_url": "https://www.nps.gov/choh/getinvolved/volunteer.htm",
    "source_role": "official_program",
    "regions": [
      "DC",
      "MD"
    ],
    "opportunity_types": [
      "volunteering",
      "activity"
    ],
    "notes": "Lists C&O Canal programs from Georgetown to Cumberland: Billy Goat Trail Stewards, Canal Stewards, Bike Patrol, Level Walkers, Visitor Services.",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "nps-choh-kids-youth",
    "name": "NPS C&O Canal NHP — Kids & Youth Hub",
    "owner": "U.S. National Park Service",
    "source_url": "https://www.nps.gov/choh/learn/kidsyouth/main.htm",
    "source_role": "official_directory",
    "regions": [
      "DC",
      "MD"
    ],
    "opportunity_types": [
      "internship"
    ],
    "notes": "C&O Canal youth hub linking to Junior Ranger, Park Exploration, Online Discovery, and park Internships.",
    "review_interval_days": 365,
    "status": "watch"
  },
  {
    "id": "co-canal-trust-volunteer",
    "name": "C&O Canal Trust — Volunteer Programs",
    "owner": "C&O Canal Trust",
    "source_url": "https://www.canaltrust.org/philanthropic/volunteer-programs/",
    "source_role": "official_program",
    "regions": [
      "DC",
      "MD"
    ],
    "opportunity_types": [
      "volunteering",
      "activity"
    ],
    "notes": "Official park partner running Canal Community Days, Canal Stewards (adopted park sections), and Quartermasters, with volunteer request form.",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "potomac-conservancy-stewards",
    "name": "Potomac Conservancy — Potomac Stewards",
    "owner": "Potomac Conservancy",
    "source_url": "https://potomac.org/canal-stewards",
    "source_role": "official_program",
    "regions": [
      "DC",
      "MD",
      "VA"
    ],
    "opportunity_types": [
      "volunteering",
      "activity"
    ],
    "notes": "Monthly outdoor stewardship events plus four annual National Days of Service (MLK Day Jan, Watershed Cleanup Apr, Trails Day Jun, Public Lands Day Sep).",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "trust-national-mall-youth-ambassador",
    "name": "Trust for the National Mall — Youth Ambassador Program",
    "owner": "Trust for the National Mall",
    "source_url": "https://nationalmall.org/content/youth-ambassador-program",
    "source_role": "official_program",
    "regions": [
      "DC",
      "National"
    ],
    "opportunity_types": [
      "volunteering"
    ],
    "notes": "Structured 60-hour / 12-week National Mall service/internship program covering visitor engagement, training materials, and social/newsletter content.",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "folger-secondary-shakespeare-festival",
    "name": "Folger Secondary School Shakespeare Festival",
    "owner": "Folger Shakespeare Library",
    "source_url": "https://www.folger.edu/teach/student-programs/secondary-school-shakespeare-festival/",
    "source_role": "official_program",
    "regions": [
      "DC",
      "MD",
      "VA"
    ],
    "opportunity_types": [
      "activity"
    ],
    "notes": "FREE non-competitive festival where school/drama/homeschool groups (2–60+ students) perform 15-minute Shakespeare scenes on the Folger stage; bus support available.",
    "review_interval_days": 365,
    "status": "watch"
  },
  {
    "id": "stc-youth-teen-classes",
    "name": "Shakespeare Theatre Company — Youth & Teen Classes 26/27",
    "owner": "Shakespeare Theatre Company",
    "source_url": "https://www.shakespearetheatre.org/events/youth-teen-classes-26-27/",
    "source_role": "official_program",
    "regions": [
      "DC"
    ],
    "opportunity_types": [
      "pre_college",
      "course",
      "activity"
    ],
    "notes": "Winter 2027 six-week Saturday classes (Jan 23–Mar 6, $259) including Classical Monologues for College Auditions (ages 14–17); need-based scholarships available.",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "theatre-lab-musical-theatre-teens",
    "name": "The Theatre Lab — Musical Theatre Institute for Teens",
    "owner": "The Theatre Lab School of the Dramatic Arts",
    "source_url": "https://theatrelab.org/musical-theatre-institute-for-teens/",
    "source_role": "official_program",
    "regions": [
      "DC"
    ],
    "opportunity_types": [
      "course",
      "activity"
    ],
    "notes": "Selective summer musical theatre production intensive (two 4-week sessions, $1,550/session, dual-session discount); 2027 apps open Jan 2027 (Mar 1 deadline).",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "sitar-arts-afterschool-drama",
    "name": "Sitar Arts Center — Afterschool Drama & Summer Musical",
    "owner": "Sitar Arts Center",
    "source_url": "https://www.sitarartscenter.org/programs/arts-afterschool/drama/",
    "source_role": "official_program",
    "regions": [
      "DC"
    ],
    "opportunity_types": [
      "course",
      "activity"
    ],
    "notes": "Year-round afterschool classes (Acting, Playwriting w/ YPT, Musical Theater, Recording Engineering/Sound Design) and 6-week summer musical.",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "826dc-free-youth-writing-programs",
    "name": "826DC — Free Youth Writing & Publishing Programs",
    "owner": "826DC",
    "source_url": "https://826dc.org/programs/",
    "source_role": "official_program",
    "regions": [
      "DC"
    ],
    "opportunity_types": [
      "activity"
    ],
    "notes": "Free year-round After-School Writing Lab, Writing Workshops, Field Trips, and Young Authors' Book Project at 826DC and partner DC schools.",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "826dc-get-involved",
    "name": "826DC — Get Involved (Volunteer, Internships & Ambassadors)",
    "owner": "826DC",
    "source_url": "https://826dc.org/get-involved/",
    "source_role": "official_program",
    "regions": [
      "DC"
    ],
    "opportunity_types": [
      "internship",
      "volunteering"
    ],
    "notes": "Entry point for 826DC tutoring/program volunteers, internships, and low-commitment Ambassador outreach.",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "usna-stem-outreach",
    "name": "U.S. Naval Academy STEM Outreach & Programs",
    "owner": "U.S. Naval Academy (USNA)",
    "source_url": "https://www.usna.edu/STEM/outreach.php",
    "source_role": "official_program",
    "regions": [
      "MD",
      "DC",
      "VA"
    ],
    "opportunity_types": [
      "summer_program",
      "activity",
      "pre_college"
    ],
    "notes": "USNA STEM Center outreach portal covering Summer STEM, SeaPerch robotics, and regional student events.",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "vt-upwards-k12-outreach",
    "name": "Virginia Tech UPWARDS High School Summer Camp",
    "owner": "Virginia Tech (ECE / UPWARDS)",
    "source_url": "https://upwards.ece.vt.edu/k-12-outreach.html",
    "source_role": "official_program",
    "regions": [
      "VA"
    ],
    "opportunity_types": [
      "summer_program",
      "pre_college",
      "research"
    ],
    "notes": "Two-week residential summer camp at Virginia Tech Blacksburg focused on semiconductor fabrication and electronics.",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "vt-dc-area-summer-stem",
    "name": "Virginia Tech DC Area Summer STEM Programs for High School Students",
    "owner": "Virginia Tech (Greater Washington, D.C. Metro)",
    "source_url": "https://stem.dcarea.vt.edu/programs-and-services/k-12-stem-pathways/STEM-programs/summer-stem-programs-for-high-school-students.html",
    "source_role": "official_program",
    "regions": [
      "VA",
      "DC",
      "MD"
    ],
    "opportunity_types": [
      "summer_program",
      "course",
      "activity"
    ],
    "notes": "Alexandria Academic Building One hands-on high school STEM summer programs (drones, flight science, sensors, coding, engineering); registration opening soon.",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "vt-trio-upward-bound",
    "name": "Virginia Tech TRIO Upward Bound Programs",
    "owner": "Virginia Tech TRIO Programs",
    "source_url": "https://trioprograms.vt.edu/upwardbound.html",
    "source_role": "official_program",
    "regions": [
      "VA"
    ],
    "opportunity_types": [
      "pre_college",
      "summer_program",
      "activity"
    ],
    "notes": "Free year-round tutoring, college prep workshops, 1-on-1 mentorship, stipend, and summer residential component for eligible high schoolers.",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "uva-summer-high-school-students",
    "name": "UVA Summer Session for High School Students (UVA Advance & Courses)",
    "owner": "University of Virginia (UVA)",
    "source_url": "https://summer.virginia.edu/for-high-school-students",
    "source_role": "official_program",
    "regions": [
      "VA",
      "Remote"
    ],
    "opportunity_types": [
      "pre_college",
      "summer_program",
      "course"
    ],
    "notes": "Four-week UVA Advance residential program and visiting undergraduate Summer Courses (1000/2000-level) for rising juniors and seniors.",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "mcpl-teen-volunteer-info-session",
    "name": "MCPL Teen Volunteer Information Session (Quince Orchard / LibNet)",
    "owner": "Montgomery County Public Libraries (MCPL)",
    "source_url": "https://mcpl.libnet.info/event/17475268",
    "source_role": "official_program",
    "regions": [
      "MD"
    ],
    "opportunity_types": [
      "volunteering"
    ],
    "notes": "MCPL LibNet volunteer info session listing school-year roles, application packet process, and 1 SSL hour for attendance; monitor LibNet for upcoming sessions.",
    "review_interval_days": 30,
    "status": "watch"
  },
  {
    "id": "aacpl-teens-hub",
    "name": "Anne Arundel County Public Library — Teens Hub (Ages 11+)",
    "owner": "Anne Arundel County Public Library (AACPL)",
    "source_url": "https://www.aacpl.net/teens",
    "source_role": "official_directory",
    "regions": [
      "MD"
    ],
    "opportunity_types": [
      "activity",
      "volunteering",
      "course"
    ],
    "notes": "Official AACPL Teens portal with Teens (Ages 11+) event calendar, Club 1117 Review Crew, and branch teen programs.",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "rockville-teens-adventure-sports",
    "name": "City of Rockville — Teens and Adventure Sports",
    "owner": "City of Rockville (MD)",
    "source_url": "https://www.rockvillemd.gov/services/teens-and-adventure-sports/",
    "source_role": "official_program",
    "regions": [
      "MD"
    ],
    "opportunity_types": [
      "activity",
      "summer_program"
    ],
    "notes": "Year-round municipal teen activities, Teens on the Go (ages 11-16), outdoor adventure sports, and skate programs.",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "umd-terp-young-scholars",
    "name": "UMD Terp Young Scholars (Summer 2027 Pre-College)",
    "owner": "University of Maryland (UMD Extended Studies)",
    "source_url": "https://exst.umd.edu/current-incoming-and-former-umd-students/terp-young-scholars",
    "source_role": "official_program",
    "regions": [
      "MD",
      "Remote"
    ],
    "opportunity_types": [
      "pre_college",
      "summer_program",
      "course"
    ],
    "notes": "Three-week summer pre-college program (July 12-30, 2027) where rising 10th-12th graders earn 3 UMD university credits.",
    "review_interval_days": 180,
    "status": "watch"
  },
  {
    "id": "congressional-award-program",
    "name": "The Congressional Award (Youth Ages 14-24)",
    "owner": "The Congressional Award Foundation (U.S. Congress)",
    "source_url": "https://congressionalaward.org/the-program/",
    "source_role": "official_program",
    "regions": [
      "National",
      "DC",
      "MD",
      "VA"
    ],
    "opportunity_types": [
      "activity",
      "volunteering",
      "competition"
    ],
    "notes": "Official non-competitive U.S. Congress youth award across Voluntary Public Service, Personal Development, Physical Fitness, and Expedition/Exploration.",
    "review_interval_days": 365,
    "status": "watch"
  },
  {
    "id": "zooniverse-citizen-science-projects",
    "name": "Zooniverse Citizen Science Research Projects",
    "owner": "Zooniverse",
    "source_url": "https://www.zooniverse.org/projects",
    "source_role": "official_directory",
    "regions": [
      "Remote",
      "National"
    ],
    "opportunity_types": [
      "research",
      "volunteering"
    ],
    "notes": "Free online people-powered research platform where students contribute to real astronomy, biology, climate, and history datasets.",
    "review_interval_days": 90,
    "status": "watch"
  },
  {
    "id": "nsda-student-speech-debate",
    "name": "National Speech & Debate Association — Student Opportunities",
    "owner": "National Speech & Debate Association (NSDA)",
    "source_url": "https://www.speechanddebate.org/students/",
    "source_role": "official_sponsor",
    "regions": [
      "National",
      "Remote"
    ],
    "opportunity_types": [
      "competition",
      "scholarship",
      "activity"
    ],
    "notes": "Official hub for high school speech and debate competitions, USA Debate, Honor Society, and student scholarships.",
    "review_interval_days": 365,
    "status": "watch"
  }
]
$sources$::jsonb) as x(
  id text, name text, owner text, source_url text, source_role text,
  regions text[], opportunity_types text[], notes text, review_interval_days smallint, status text
)
on conflict (id) do nothing;
