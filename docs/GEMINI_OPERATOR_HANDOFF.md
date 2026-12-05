# Gemini operating handoff

Read the [finder decision and source pilot](OPPORTUNITY_FINDER.md) for the latest collaborative design and review evidence.

## Owners and systems

| Work | Primary tool | Record of work |
| --- | --- | --- |
| Engineering, migrations, catalog tooling, and review queue | Antigravity | Git branches, Supabase migrations, and the existing admin workflow |
| Discovery across official public sources | Gemini Deep Research | Candidate report and draft JSON for the existing import process |
| Weekly scouting and near deadline checks | Existing Gemini opportunity scouting schedule | Gemini output feeds the same review queue |
| Independent architecture and risk review | Claude | Review notes on the proposed change or migration |
| Career Club, study and tutoring prep, investing education, and admin briefs | Existing Gemini Skills and schedules | Private Gemini results, existing Sheets, Docs, and Notion |
| Source-based study and practice | Existing NotebookLM notebooks | Original sources and notebook artifacts |
| School assignment data | School Apps Script | Private Academic Review sheet. Classroom supplies assignments and due dates. Completion remains unknown. |

Supabase Postgres and Auth retain production ownership. Next.js and Vercel retain application hosting. Changing the operating agent needs no data copy, schema change, or service purchase. Notion owns project priorities, Sheets owns activity records, and Drive owns files. A research batch is a review input, so there is one catalog.

## Run a catalog cycle

1. Ask Gemini Deep Research for up to five new or materially changed opportunities for DMV high school students. Prioritize grades 9 to 10 and prioritize official sponsors. Ask for the official program and application URLs, exact source quotes for the current cycle and deadline or rolling status, eligibility, residency and cost or pay, plus the date checked and questions still open. A prior-cycle page is a watch item. Leave unsupported fields unknown. Use public web sources.
2. Antigravity compares candidates with the existing source registry, the review queue or an authorized catalog export, and existing batches. Use official sponsor plus program plus cycle to identify duplicates, and keep uncertain or changed dates for review. Shape candidates with [the batch template](opportunity-batch.template.json). Fetch the official sources using the existing launch tools where practical. See [data entry](DATA_ENTRY.md) for browser-only sources and for rules on storing snapshots.
3. Run the existing `npm run launch:check-batch -- <batch.json>` when source snapshots are available. Report results, open evidence gaps, duplicate candidates, and links a reviewer should check. In the existing admin interface, Validate (dry run) previews imports. Create drafts and verify in the authorized admin workflow after owner approval for production changes. A human compares claims with the official current-cycle evidence before publishing.
4. Use the existing admin review queue for re-verification. Prioritize changed or broken links, deadlines in the next 30 days, and stale listings. Keep draft and review status distinct from public availability. Report counts for sourced leads, duplicate or blocked leads, draft-ready records, and items needing human review.

## First Antigravity session

Confirm this worktree and current commit. Trace a candidate through the batch template, evidence checker, admin import dry run, review queue, and publication gate. Check instructions against code and identify the first small improvement that reduces weekly review time. Provide a reviewable plan with relevant paths, assumptions, and a scratch-only verification plan. Keep credentials and student data out of prompts and artifacts.

For a future schema change, add a new timestamped migration, assess row-level security and audit behavior, document backup and rollback, and test against scratch data. Have Claude review the proposed changes when they affect data ownership, migrations or publication. A production approval should identify the exact change, expected impact, and rollback.

## School account boundary

The personal Gemini workspace can access its own Google Workspace. The school system remains separate. The Sunday brief uses connected sources and reports unavailable sources. Grade monitoring requires a school-approved report or an export deliberately supplied by the owner. Leave the existing school Classroom sync in place.

## Claude review and first priorities

Claude independently reviewed the data operating model, data entry workflow, launch runbook and database guard. We agreed to keep Supabase and use the existing admin gates. Before any production handover, confirm the applied status of migration `20261202000000_actionable_windows.sql` and its associated catalog review through owner-approved production evidence. The repository alone does not prove deployment. Pull a fresh admin review queue and size the current backlog before selecting a cadence.

A successful quote check proves a quote exists in the supplied snapshot. Capture snapshots from actual official pages before validating. Preserve the original batch on retries so the existing duplicate checks remain effective. Keep production database connection strings and privileged keys outside AI workspaces. Browsing access, repository access, and authority to publish are three separate permissions.

## First Antigravity result

The read-only Antigravity session reviewed the batch template, local evidence validation, admin dry run and human verification. It confirmed that the admin dry run classifies rows without writing them and that snapshot validation is separate. It proposed surfacing verification-readiness warnings during dry run so missing residency or cost decisions are visible before a draft is created. Next engineering item: keep incomplete draft imports valid, expose the reasons those drafts cannot be verified yet, and validate the behavior with the repo's existing test suite. Review duplicate URL normalization separately unless the same change is required for correctness.

## Deep Research pilot prompt

Find up to five opportunities that DMV high-school students can act on now or for which the sponsor announced a future opening. Prioritize grades 9–10 and include a mix of paid work, STEM, and service. Use Google Search and public sponsor sources. For each candidate provide program and sponsor, cycle, official source and application URLs, deadline or documented rolling status, age or grade, residency, location or format, cost or pay, date checked, and short exact source quotes for the cycle, application window, and eligibility. Use one row per program cycle. Leave unsupported fields unknown and place closed, prior-cycle, or uncertain leads in a watch list. Output a compact candidate table and a review queue for Antigravity. Use public web sources and do not submit, send, import, or publish.
