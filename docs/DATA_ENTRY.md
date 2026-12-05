# Loading real opportunities (the part that decides whether this product works)

Principle: **AI/people propose → a human verifies against the official page → the deterministic engine uses it.**
Never copy requirements from memory, aggregator sites ("top 15 summer programs…"), social posts, or search-result snippets.
Smaller and fully verified beats a long list.

## What counts as a valid source
The organization's **own** page (program page, application portal, official PDF/handbook) — read on the day you verify.
Not valid: blogs, listicles, Reddit/TikTok, Google/AI summaries, counselor emails without a link to the official page.

Use `data/leads/career-club-opportunities.json` as a prioritized discovery queue from the Washington Latin Career Club sheet. Its existing review labels are preserved, but even entries labeled “Verified — official” must be rechecked for the current cycle before creating a public record. Reddit can help identify a program or suggest what students found valuable; it is never evidence for dates, eligibility, cost, pay, or availability.

## What to capture per opportunity (all from the page; leave blank if the page doesn't say)
| Need | Field(s) | Notes |
|---|---|---|
| Where you read it | `source_url`, `application_url` | Official pages only |
| Current program cycle | `evidence.current_cycle` | Quote text that shows the application/program cycle currently posted. Old or recurring past cycles are not enough. |
| Application window | `application_deadline` (+ `application_open_date`), or `rolling_admission: true` | A dated deadline **must** be backed by `evidence.application_deadline`. Leave the deadline blank only for documented rolling admission: set `"rolling_admission": true` **and** quote `evidence.rolling` (e.g. "Applications are accepted on an ongoing basis."). A blank deadline without both is not publishable: the database refuses to verify it and the public directory hides it. If the window is announced but not open yet, enter `application_open_date` so students see "Opens …" instead of an Apply button. |
| Eligibility | `min_age`/`max_age` (+`age_reference_date` if "by June 1"), `min_grade`/`max_grade` (grade *at application time*), `eligible_graduation_years`, `allowed_states`, `allowed_zips`, `allowed_counties`, `allowed_schools`, `residency_scope`, `citizenship_requirement`, `min_gpa`, `schedule_period`, `attested_requirements` (`financial_need`, `college_four_year`, `college_any`: only when the page states it; evidence key `need` or `college`) | Only what the page states. Set `residency_scope` to confirmed open only when the official page confirms that there is no residency restriction. |
| Unmodeled eligibility | `unstructured_requirements` (one condition each) | Students see each as needing confirmation. Do not put application directions here. |
| Application directions | `application_instructions` (one direction each) | Use for steps such as starting a school club. These are marked as sponsor instructions, not eligibility checks. |
| School limits | `allowed_schools` | List each explicitly eligible school. Non-exact student school names remain unresolved for sponsor confirmation. |
| Location / pay / cost | `location_*`, `work_mode`, `is_paid`, `compensation_description`, `cost_status`, `cost_min`, `cost_max`, `cost_description` | Unknown cost is not free. Scholarships/competitions can use not applicable for program cost. |
| Type / topics | `opportunity_type`, `interests` | Interests are slugs from the `interests` table |

## Pages the fetch script can't read (bot-blocked, JavaScript-only, or PDF)
`launch:fetch` makes one polite request and stores the text. If a site answers 403, renders with JavaScript, or the source is a PDF:
1. Open the page in a normal browser (or download the official PDF) and copy the visible text into a file. For PDFs on macOS: `osascript -l JavaScript scripts/launch/pdf-to-text.jxa file.pdf > file.txt` (Linux: `pdftotext`).
2. `npx tsx scripts/launch/snapshot-from-text.mts <official url> file.txt` stores it as a dated, hashed snapshot in the same format (zero-width characters from PDF extraction are removed; nothing else is changed).
3. Quote from it as usual; `launch:check-batch` treats it like any other snapshot. Do not use a snapshot for a page you did not actually read on the day.

## What "verified" means (enforced by the database since 2026-12-02)
A verified listing has (1) a current-cycle quote, (2) a dated deadline with a quote **or** documented rolling admission with a quote, and (3) an official application link that is not known to be broken (404/410). A database trigger refuses any verification that is not made by an admin with that evidence recorded, so rows can no longer be inserted "verified" from the SQL editor (as happened on 2026-11-25). Ordinary edits, archiving and unverifying are never blocked. Students see listings without a confirmed window under "Application window not confirmed", never as Apply-now recommendations; the public directory hides them.

## Triage (cheap first pass, no AI)
`npm run launch:triage -- data/snapshots` reads stored snapshots and proposes status (open, upcoming, rolling, closed, not posted, not for high schoolers, ambiguous), a deadline and grade range, each with the verbatim line it came from. Measured on 2026-12-02: on 40 labeled pages it found 32 of 37 deadlines (2 wrong, 0 invented quotes) in about 30 ms; on 41 real undated listings it surfaced all 8 real deadlines but also 12 proposals a reviewer rejected (scholarship, payment, opening and vague dates). It decides **which pages deserve a person first**; it never fills a record on its own. Model extraction (Haiku, about $0.20 per 40 pages and 158 s) was only slightly more accurate on deadlines and still made a false accept, so it is not used for structured fields.

## Workflow
1. Read the official page. Write the record (see `docs/opportunity-batch.template.json`). Include a current-cycle quote, deadline or rolling quote, and exact evidence for every structured eligibility, pay, cost, schedule, and application fact you enter.
2. Admin → **Import from URL** → paste the JSON, name the batch (e.g. `2026-10-dmv-batch-1`) → **Validate (dry run)** → fix errors → **Create drafts**.
   - Drafts are **unverified** and invisible to students. Duplicates (same title + organization + source URL + cycle date, i.e. `program_start_date` or else `application_deadline`) are skipped, so re-running a partly imported batch only creates the missing drafts. Editing a title or deadline before a retry defeats this check: retry with the batch exactly as first submitted. Placeholder hosts (example.org, localhost…) are rejected.
   - The dry run highlights missing publication form decisions on otherwise valid drafts. Run the offline evidence check separately against fresh snapshots of the primary source and each cited page.
3. Open each draft (**Review & verify →**). Compare every field and each evidence quote with the live page. Tick *"I compared every field…"* → **Save & verify**. That stamps the verification date and your account.
4. Every change is recorded (who/when/which fields) in the draft's **Change history**.
5. Re-check on schedule: Admin → *Review queue* lists every verified listing with a due date (deadline within 30 days: weekly; open dated window: every 14 days; announced window: on its opening day; rolling: every 30 days; never past the 30-day public limit) and a suggested day at a fixed daily load, so a batch verified together does not expire together. `npm run launch:reverify-plan -- --input listings.json --csv plan.csv` prints the same plan offline. Then open the official page → **Re-checked: nothing changed** (or edit and re-verify). Listings older than `REVERIFY_AFTER_DAYS` show a "needs recheck" flag to students.
   Triage first with one command: put the official URLs in a file and run `npm run launch:fetch -- --list urls.txt`. Each line says
   `changed` (visible text differs: re-read every listing citing it), `unchanged` / `not_modified` (re-confirmed; a 304 downloads nothing),
   or `failed_kept_previous` (403/404/5xx: the good snapshot is kept, open the page in a browser). Raw HTML hashes are not used for this:
   on 2026-12-02 27 of 44 unchanged pages returned different bytes on back-to-back requests. A changed hash never edits a listing by itself.
6. Before launch run `supabase/remove-samples.sql` so fictional samples disappear.

## Leads to check (NOT verified — I could not read any of these pages)
Organizations commonly relevant to DMV high-schoolers. Existence, current cycle, deadlines and eligibility are all **unknown until you read the official page**:
- Smithsonian Office of Academic Appointments & Internships (high-school internships)
- NIH Summer Internship Program in Biomedical Research (Bethesda, MD)
- NIST high-school/summer programs (Gaithersburg, MD) · NASA Goddard (Greenbelt, MD) via NASA's intern portal
- Library of Congress internships · Johns Hopkins APL (Laurel, MD)
- DC Department of Employment Services — Marion S. Barry Summer Youth Employment Program (DC residents)
- DC OSSE — DC Tuition Assistance Grant (DCTAG) · BroadFutures (DC)
- George Mason University — Aspiring Scientists' Summer Internship Program (VA)
- County public-school service-learning/work-based-learning offices (MCPS, FCPS, PGCPS, APS, DCPS)
- Science & Engineering Fair of Metropolitan Washington · University pre-college programs (UMD, GMU, Georgetown, American, Howard)
- Local community foundations' scholarship pages

## Why this is the product's moat
Anyone can publish a list. What students and counselors can't get elsewhere: each result says **why** (every rule shown), flags what we couldn't confirm, shows the **date a human last verified it** and the official link, and is local to DC/MD/NoVA. Protect those three things; don't add unsourced listings to look bigger.
