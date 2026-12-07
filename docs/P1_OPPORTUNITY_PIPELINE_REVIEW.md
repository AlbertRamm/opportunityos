# P1 review: how we find, update, and verify opportunities

Status: draft critique for owner review. Not a decision. Written from the repo docs (`OPPORTUNITY_FINDER.md`, `DATA_OPERATING_MODEL.md`, `GEMINI_OPERATOR_HANDOFF.md`) and the Mac working copies on 7 December 2026. Gemini Deep Research and Antigravity outputs were not found on disk; this review does not rely on them.

## Short answer

The pipeline is designed to make each verified listing trustworthy. It was not designed around the fact that **a human reviewer's minutes are the only real bottleneck**, and nothing in the repo measures how many verified listings one reviewer produces per hour. Until that number exists, every new piece of machinery (series IDs, cohort labels, lifecycle states, source registry, matching) is a guess about a constraint we have not measured.

## What the evidence in the repo says

- **Discovery yield is zero so far.** The December 4 pilot produced three AI-discovered records. All three failed the evidence gate. Two lacked required snapshots; one used a stale snapshot and quotes that failed containment.
- **Automated fetch is weak.** The existing fetcher read 4 of 7 sponsor pages and got three HTTP 403 responses.
- **The machine suggestions are not opportunities.** The "34 suggested actionable leads" are triage output, and the docs call them machine suggestions. The risk is that the UI or a counselor treats them as open.
- **The docs already say human verification is the main cost** (`DATA_OPERATING_MODEL.md`: "Human verification time is the main operating cost").
- **The verified count is not stated anywhere.** `DATA_OPERATING_MODEL.md` says catalog size follows verified coverage. We do not know that number, so we cannot judge whether the product has enough content for a student to find a fit.

## Which opportunities are easiest to find, and which we should show

Easiest to find and verify: official, recurring, local sources with a fixed intake calendar. Examples in the repo: DC Public Library teen programs, Prince George's County youth employment, Smithsonian youth programs, Arlington Public Library teen volunteers, county recreation and workforce offices, and sponsor FAQs.

These are also the ones that expire every cycle. So "easy to find" and "easy to keep current" are different problems.

Hard to find or verify: paid internships with exact residency and age rules, school-restricted postings, grade 11–12 programs with competitive selection, remote programs with unclear residency, and anything with a shift calendar or a portal that is down.

Recommendation on what to show:

1. **Open now:** a working official application route, a current-cycle quote for the deadline or rolling status, and a verification date within 14 days. Nothing else.
2. **Opens on a known date:** the sponsor has published the next intake date. Show the date and the source.
3. **Watch:** no posted cycle. Show it on a separate page, not in the main results, with the check date.
4. **Never public:** machine suggestions, leads from directories or forums, and records that failed the gate.

Hard-to-verify items should be visible only as "watch" or "requires confirmation," not hidden and not presented as open. Students need to know these exist, but they should not appear in the same results as verified items.

## The biggest question: finding, updating, verifying

### Finding

We are treating AI discovery as the main path. The evidence so far does not support that. Options we have not compared on equal footing:

- **Monitor the existing 200-source registry.** Deterministic, cheap, and repeatable. The gap is intake-date detection, not discovery.
- **Counselor and partner submissions.** Already part of the Career Club registry. Cheap to process if the intake form asks only for the sponsor and the official page.
- **Student reports.** Ask a few students what they actually applied to and where they found it. This is a discovery source we have not used.
- **Manual sweep of a fixed list.** Two hours a week for ten local directories, logged. This gives a baseline to beat before we build more discovery tooling.

Recommendation: stop adding discovery machinery. Run the three-week comparison that `OPPORTUNITY_FINDER.md` already proposes, with a manual baseline included, before choosing a discovery method.

### Updating

Current design: 14-day rechecks while open, weekly in the final 30 days, 30-day maximum age. Each recheck needs a human. At any real catalog size, that is most of the reviewer's week.

Cheaper signals that do not need a human to decide:

- Link status (200, 304, 403, 404) and page hash change. These trigger review; they never update a listing.
- Deadline countdown. A listing whose stated deadline has passed moves to "closed" automatically. This is already a rule (no expired deadline appears open); it should be enforced by code, not by a reviewer.
- Listings with no posted deadline and no reviewer touch in 30 days drop to "unverified" automatically rather than being rechecked on a schedule.

Only items with a deadline in the next 60 days or an open application should get scheduled human rechecks.

### Verifying

The docs already concede that keyword and quote checks prove only that a quote exists in a snapshot, not that it supports a grade, residency rule, or cohort. So verification stays a human judgment. The design question is how to make that judgment fast:

- Limit decision-critical fields to four: official next step, deadline or rolling statement, age or grade, and cost or pay. Everything else is optional and can show as "unknown."
- One review screen per listing: source URL, captured snapshot, the four fields with quotes, one verify action. The existing admin workflow may already be close; this should be measured, not assumed.
- Record reviewer minutes per verified listing from the first real review. Without that, we cannot pick a weekly volume.

## Over-engineering to check

- Series IDs, cohort labels, and program identity are the right long-term model, but they are not needed to publish the first 30 verified listings. Defer them until duplicates actually cause errors.
- The matching and saved-items work assumes a catalog size we have not reached. Measure the catalog first.
- The 200-source registry is useful as a watch list, not as a publication source. Do not expand it further until the monitoring path is measured.

## Proposed next two weeks

1. Count the current verified, public, non-expired listings and the reviewer backlog. Write the number down.
2. Choose 20 sponsors from the registry with known intake calendars. Each week, one reviewer runs the four-field checklist. Log minutes, verified count, and rejections.
3. Use Gemini Deep Research only for gap-filling, with the fixed prompt in `GEMINI_OPERATOR_HANDOFF.md`. Its output is leads only and goes through the same gate.
4. Show the "watch" and "opens on a date" lanes in the UI before adding more listings.
5. After two weeks, decide: verified listings per reviewer hour, and whether the catalog is large enough to be useful. Only then decide what to build.

## Open questions for the owner

- What is the current number of verified public listings?
- How many reviewer hours per week can realistically be spent?
- Is the production migration `20261202000000_actionable_windows.sql` applied? The repo does not prove it.
- Which Gemini Deep Research output, if any, should be treated as the first real pilot result?
