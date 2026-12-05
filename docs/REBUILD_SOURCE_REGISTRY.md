# OpportunityOS source registry rebuild

## Assignment for Antigravity

Find and verify at least **100 distinct official discovery sources** for DMV high school students. Start from public search and sponsor pages. The local watch list starts empty. Do not treat the previous list as candidates or carry old rows forward. A useful source rediscoverable through independent research may be included if it passes the new review.

Build in waves of about 25 so progress is saved. Use public official government, school district, library, museum, university, nonprofit, employer, or competition sponsor sites and their designated application portals. Prioritize DC, reachable Maryland and Northern Virginia, and remote options open to local students. Seek paid work, service, internships, summer programs, competitions, and learning. Put particular weight on students in grades 9–10 and options that are free, paid, or accessible by transit. Include at least 30 distinct organizations across the qualified set. A county home page, repeated pagination, search results, mirrors, a general directory with no useful youth listings, and a dead link do not count.

For each candidate, actually open the exact official URL and write a short evidence note on what you saw. Record sponsor, page title, canonical URL, regions, categories, what the page can reveal, relevance to grades 9–10, stated restrictions or unknowns, source role, date checked, and a recheck cadence. Use the registry fields `id`, `name`, `owner`, `url`, `region`, `types`, `audience`, `source_role`, and `review_cadence`. In the candidate file also record `checked_on` and `evidence_note` per qualified row. List useful but unresolved pages separately and exclude them from the qualified count. A verified source page does not establish that every listing on it is open. Do not infer current openings, grades, cost, or residency.

Start by delivering the first wave, then continue to 100 verified sources. Save intermediate results as `data/sources/rebuild-candidates.json` with separate `qualified` and `unresolved` arrays. Report unique source and sponsor counts, coverage by geography and type, and limitations. Provide a first-pass priority group for recurring monitoring. Leave the empty registry and SQL seed for review until the candidate research is complete.

Use public web data only. Keep all changes local to this worktree. Do not touch previous evidence snapshots, current listings, hosted Supabase, production, customer data, billing, or publishing. Avoid privileged credentials, external communications, and paid APIs.

## Local reset

The JSON watch list and its SQL seed contain zero sources. The previous 30 source entries are recoverable from Git on the prior branch. Existing listing evidence, previous snapshots and production records are preserved. The empty seed contains no delete operation.
