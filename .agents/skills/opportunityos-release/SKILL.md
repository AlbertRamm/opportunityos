---
name: opportunityos-release
description: Prepare and ship an authorized OpportunityOS website release from standalone Antigravity. Use when the owner asks to push, ship, deploy, or make an OpportunityOS change live.
---

# OpportunityOS release

Read the repository instructions and [release runbook](../../../docs/ANTIGRAVITY_RELEASE.md). This workflow is shared across chats opened in this project. An explicit owner request to ship the identified reviewable change live authorizes that release. A request to prepare or test only authorizes a local change or preview as requested.

1. Identify the exact changes, target branch and release type. Keep unrelated edits and unverified records out of the release. Check where the actual application consumes data and separate a website release from a database operation.
2. Check GitHub access non-destructively, run the applicable local checks and inspect the change. If the release expects a database migration or source import, prove that prerequisite or surface the exact database operation and approval it needs. Never report a database import based on a Git push.
3. Use the repository's configured Git remote and existing access. Push a review branch when practical and use the verified Vercel preview. Follow protected-branch and/or pull request requirements. For an explicitly authorized live release, use the approved GitHub merge or fast-forward route into the confirmed Vercel production branch. Do not force push, bypass policy, or deploy from a dirty tree.
4. Verify the GitHub production commit and Vercel Production deployment status, then run a public live check. Give the owner the exact commit, deployment link or status evidence, live URL, what was confirmed, and anything still pending.
