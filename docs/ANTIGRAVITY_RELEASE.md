# OpportunityOS releases in Antigravity

Open the standalone Antigravity project for this repository. From any conversation in the project, invoke `/opportunityos-release` and name the change. The project skill is stored in Git so it can follow the project across branches and chats.

## Route and preflight

- GitHub repository: `AlbertRamm/opportunityos`. On this Mac, the repository-local `antigravity-release` remote is the dedicated SSH push route. Verify it points to that exact repository and use explicit target refs. Keep `origin` for HTTPS fetches. The repository deploy key and push dry run were verified on this Mac in a new standalone Antigravity conversation. The sandboxed command could not follow the linked worktree metadata. The app’s normal outside-sandbox terminal flow succeeded. Use that flow if the sandboxed Git check fails, without changing global permissions.
- The production log records `main` as Vercel's production branch and https://opportunityos-ochre.vercel.app as the live URL. Confirm current settings and deployment state before releasing.
- This Mac should use a repository-scoped GitHub credential. Never paste a private key, token, database connection string, or password into prompts or repo files. Keep any permission rule limited to this project and its needed Git operations. The browser can check GitHub and Vercel status using the owner's existing sessions.
- Before promotion, inspect the exact diff, verify deployment dependencies, and run `npx --no-install next typegen && npm run check` for app changes. Use an existing scratch database for database tests. Verify the preview when available. If protected branches require a PR or status checks, follow those requirements.
- If Git authentication or Antigravity's tool approval blocks a command, report which command and surface the specific approval. Do not work around it with another credential or an unsafe global setting.

## Database and catalog releases

The live catalog and admin source watch list are in Supabase. Committing `data/sources/dmv.json` and `supabase/source-registry-seed.sql` does not populate the live source table. For a registry refresh, compare the verified new rows to existing rows using both IDs and canonical URLs. Use a read-only preview to report adds, existing collisions, and any proposed retirements. Prepare a separately reviewable database change and rollback. Preserve source history and published listings. Apply only the specific approved database operation using an authorized path; never give Antigravity a general database admin or service-role credential just for this workflow.

Current production rollout prerequisites are documented in [the launch runbook](LAUNCH_RUNBOOK.md). A release claim needs evidence of the target production commit and a visible live result. If production status or a required database write could not be verified, report that part as pending.
