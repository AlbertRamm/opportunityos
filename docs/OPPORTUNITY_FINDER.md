# OpportunityOS finder decision and December 4 pilot

## Decision

Build a source-led finder for DMV high school students, especially grades 9–10. Watch a curated set of official sources with repeatable checks, use Gemini Deep Research to discover candidates missing from those sources, and have one review queue feed the existing Supabase catalog. Keep discovery, evidence review, and publication separate. OpportunityOS should answer a student’s practical question: what can I do next, what will it take, and when was that checked?

| Work | Owner | Output |
| --- | --- | --- |
| Watch known sponsors | Existing fetch, triage, and review queue | Changed, unchanged, unreadable, due for review, or possible new intake |
| Look beyond the watch list | Gemini Deep Research when available on the account | Sponsor URLs, candidate cohorts, leads to compare against the catalog |
| Prepare a candidate for review | Antigravity and repository tools | Official source, current-cycle evidence, draft JSON, potential duplicates and remaining questions |
| Review logic, data and product choices | Claude and Codex | Findings, code changes, and checks |
| Confirm student-facing facts and publish | Authorized human editor | A current listing with an official next step and recorded verifier |

Use Albert’s included Gemini year for focused research passes without additional purchase. Keep recurring monitoring runnable without a model or an AI subscription. This pilot did not benchmark a completed Deep Research run.

## Where to find opportunities

1. **Start with repeatable local sources.** DC and county youth employment, school district work-based learning and service offices, libraries, recreation departments, museum youth programs, and nonprofit volunteer desks tend to surface options with practical access for younger students. Treat account-only school postings as referrals with a school restriction, and verify any public listing separately.
2. **Use public hubs to extend coverage.** Official sponsor newsletters and public calendars, workforce and library directories, university outreach, and competition organizers. Take leads from the existing Career Club registry and from counselors or nonprofit partners. Ask any partner to identify the official sponsor, intake page, eligible age/grade, and region. Avoid collecting student details in the lead intake.
3. **Use Gemini where there is a genuine gap.** Search for paid DC opportunities for ages 14–15, low-cost Maryland programs, Northern Virginia service or work options, and remote opportunities explicitly open to local students. Allocate research by gaps in eligibility, type, geography, and cost. Maintain some grade 11–12 options while prioritizing distinct results a ninth or tenth grader can actually act on.
4. **Give each source the right authority.** Sponsor program pages and their designated application portals can establish facts in their scope. A named official co-sponsor can establish facts it publishes for the same cohort. Directories, School/Career Club referrals, aggregators, forums, and AI summaries are leads. For mixed or conflicting official sections, match each claim to the right cohort and hold unresolved facts for review.

## Verification path

- **Lead:** record sponsor, program, cohort label, official program and application links, referral channel, and the next check. A future season with no posted intake belongs on watch.
- **Candidate:** use the registry and catalog to compare sponsor, program, site and cohort. Normalize equivalent URLs and preserve meaningful query parameters. The current importer uses title, organization, URL, and start date or deadline. An edited deadline or changed title can still create a possible duplicate. Longer term, use an editor-confirmed program series ID and a separate cohort label including term/session when needed. A shared sponsor page can describe several programs and a year can contain several cohorts.
- **Evidence:** capture the actual page in a recent snapshot. For each fact, record a short verbatim quote, URL, checked date, and scope. Inspect the surrounding text and table column. The offline checker confirms freshness and quote presence. It cannot infer that a quote supports a proposed grade or applies to the same cohort. If an official site blocks the fetch, use the normal browser or official PDF and capture only the text actually observed. Treat a blocked or empty reading as a review task.
- **Review:** confirm exact age/grade reference point, residency, schedule and travel, cost/pay, current application deadline or explicit rolling statement, and a working official next step. A general statement about high school cannot prove a precise grade rule. A shift calendar, portal outage or a contact-only route needs its own confirmation. Distinguish apply, contact sponsor, check next cycle, and availability unknown.
- **Publish:** use the existing dry run, draft creation, and human Save & verify flow. Published verified listings stay subject to the 30-day maximum. Prioritize changed or broken sources, dates in the next 30 days, overdue live listings, and the unverified/unconfirmed backlog. The admin dry run checks draft readiness, while the offline tool checks captured evidence. Both matter.

## Pilot results

On December 4 the existing fetcher read **4 of 7** sponsor pages and got **three HTTP 403 responses**. On the same seven snapshots, the updated triage preserved the DCPL rolling statement and marked its intake for route review because the sponsor page said the portal was under maintenance. It stopped treating that page as a straightforward lead to apply to. The before/after run on 106 archived snapshots produced the same 34 suggested actionable leads and the same status counts. Those are machine suggestions rather than verified openings.

| Official source | What the reviewer should conclude |
| --- | --- |
| [Smithsonian NMNH summer internship](https://naturalhistory.si.edu/education/youth-programs/high-school-internship-program) | 2027 cycle and current grades 9–11/ages 14–18 are listed. The sponsor says intake opens in mid-January. Recheck then for the exact window and updated requirements. The page labels its detailed instructions as taken from 2026. |
| [Smithsonian Q?Crew](https://naturalhistory.si.edu/education/youth-programs/qcrew-teen-volunteers) | Check back in early 2027. Watch item with no invented deadline. |
| [DC Public Library volunteering](https://www.dclibrary.org/get-involved/volunteer-library) | The teen special events section describes ongoing intake, but the application page is under maintenance. The library provides a coordinator as the official alternative. |
| [Prince George’s County youth employment](https://www.princegeorgescountymd.gov/departments-offices/human-resources-management/youth-employment-and-internships) | The 2026 summer program for ages 14–24 is closed. The separate Youth@Work internship has an 18+ minimum. The page-level triage result picked the August window from that second program. Keep the programs separate. |
| [Arlington Public Library teen volunteers](https://library.arlingtonva.us/support-your-library/volunteer-opportunities/teen-volunteers/) | The library lists a teen program and links a position feed. Verify availability and requirements of the specific role before describing it as open. |
| [Martha’s Table volunteering](https://marthastable.org/volunteer/) | The sponsor gives a general age minimum and separate age/chaperone rules for certain roles. Confirm an appropriate shift. Automated fetch returned 403. |
| [Capital Area Food Bank volunteering FAQ](https://volunteer.capitalareafoodbank.org/faqs) | Sponsor FAQ establishes role and adult-supervision rules. A static FAQ cannot establish a current shift. |

The three records in the earlier [AI discovery batch](../data/batches/pending/2026-12-discovery-pilot.json) **all failed** the evidence gate against the current snapshot store. Two lacked the required snapshots. The NASA source snapshot was stale and the proposed quotes failed containment. Keep all three pending. Newly added source registry entries are watch sources, so they need their own reviews before generating any public listings.

## How to decide whether the finder is good enough

For three weeks, compare two discovery samples using the same region/category gaps and equal reviewer time: Gemini Deep Research and manual public directory/sponsor search. Deduplicate against the same catalog baseline. Independently adjudicate every submitted lead, including the weak results. Separately measure known-source fetch/triage coverage and the issuer’s actual application route. Track:

- Distinct new leads that pass official review per reviewer hour, split by grades 9 and 10, DC/MD/VA, type, and free/paid status.
- False-open count, exact current-cycle eligibility errors, and wrong or dead next steps. Start with zero false-open classifications on the above regression cases.
- Near duplicate rate, missing source rate, 200/304 coverage, and time from initial discovery to completed review. Log median reviewer minutes, including rejected leads. Use the times to choose a sustainable weekly volume.
- Student task success: in a short supervised pilot, can a freshman and sophomore locate a fitting opportunity and reach the sponsor's correct next step? Record clicks, time, and where they got stuck. This outcome needs an actual test.

Ship only the changes that earn their keep. First review the saved local patch and work the current admin backlog. Next use the above baseline to decide which sponsors deserve routine monitoring and where Gemini adds unique coverage. Longer-term work is stable program/cohort identity, clearer action types in the student UI, and monitoring failures that reach the review queue without them being mistaken for fresh sources. Production migration and review queue status were not checked in this worktree.

## Collaboration

Claude independently traced evidence and import code, found the unsupported-grade and duplicate URL cases, and recommended tighter claim checks. Antigravity independently confirmed the same duplicate gap and recommended early form warnings, a wider county and service source mix, and a three-week discovery trial. Codex ran the public-source pilot, implemented the changes, and reconciled both reviews. We kept semantic claim validation with the reviewer rather than using keyword rules as proof. The research agent supplied additional official sources and near-miss examples.

Google product reference: [Deep Research in Gemini Apps](https://support.google.com/gemini/answer/15719111).
