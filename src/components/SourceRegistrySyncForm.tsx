"use client";

import { useActionState, useState, type ChangeEvent } from "react";
import { syncSourceRegistry, type SourceSyncState } from "@/app/(admin)/admin/sources/actions";
import type { RetireMode } from "@/lib/source-sync";
import { button, card, hint, input, label } from "./ui";

export function SourceRegistrySyncForm() {
  const [state, action, pending] = useActionState<SourceSyncState, FormData>(syncSourceRegistry, {});
  const [json, setJson] = useState("");
  const [fileName, setFileName] = useState<string | null>(null);
  const [retireMode, setRetireMode] = useState<RetireMode>("pause");

  async function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setJson(await file.text());
  }

  const summary = state.summary;
  const pauseCount = summary?.retirements.filter((r) => r.action === "pause").length ?? 0;
  const deleteCount = summary?.retirements.filter((r) => r.action === "delete").length ?? 0;
  const alreadyPausedCount = summary?.retirements.filter((r) => r.action === "already_paused").length ?? 0;
  const canApply = Boolean(summary) && summary!.invalidRows.length === 0 && summary!.collisions.length === 0;

  return (
    <section className={`${card} mt-6 p-4 sm:p-6`} aria-labelledby="source-sync-heading">
      <h2 id="source-sync-heading" className="text-xl font-semibold">Sync source registry (JSON)</h2>
      <p className="mt-1.5 text-sm text-muted">
        Compare a reviewed watch list (such as <code>data/sources/dmv.json</code>) against live <code>opportunity_sources</code> by both ID and canonical URL before applying any write.
      </p>

      <form action={action} className="mt-5 space-y-4">
        <div>
          <label htmlFor="source-sync-file" className={label}>Load JSON file</label>
          <input
            id="source-sync-file"
            type="file"
            accept=".json,application/json"
            onChange={handleFileChange}
            className="block w-full text-sm text-muted file:mr-3 file:min-h-10 file:rounded-full file:border file:border-line file:bg-surface file:px-4 file:py-2 file:text-sm file:font-semibold file:text-ink hover:file:border-ink"
          />
          {fileName && <p className={hint}>Loaded <code>{fileName}</code> into the editor below.</p>}
        </div>

        <div>
          <label htmlFor="source-sync-json" className={label}>Registry JSON</label>
          <textarea
            id="source-sync-json"
            name="json"
            rows={8}
            value={json}
            onChange={(e) => setJson(e.target.value)}
            spellCheck={false}
            placeholder='{"sources": [{"id": "...", "name": "...", "owner": "...", "url": "https://...", "source_role": "official_program"}]}'
            className={input + " font-mono text-sm"}
          />
        </div>

        <fieldset className="space-y-2 rounded-xl border border-line p-3.5 text-sm">
          <legend className="px-1 font-medium text-ink">Old sources not in this JSON</legend>
          <label className="flex items-start gap-2.5">
            <input
              type="radio"
              name="retire_mode"
              value="pause"
              checked={retireMode === "pause"}
              onChange={() => setRetireMode("pause")}
              className="mt-1"
            />
            <span>
              <strong>Pause unmatched sources (recommended)</strong> — keeps check history and linked opportunities intact.
            </span>
          </label>
          <label className="flex items-start gap-2.5">
            <input
              type="radio"
              name="retire_mode"
              value="delete_unlinked"
              checked={retireMode === "delete_unlinked"}
              onChange={() => setRetireMode("delete_unlinked")}
              className="mt-1"
            />
            <span>
              <strong>Delete unlinked unmatched sources</strong> — deletes rows with 0 checks and 0 linked listings; pauses rows with history or links.
            </span>
          </label>
          <label className="flex items-start gap-2.5">
            <input
              type="radio"
              name="retire_mode"
              value="delete_all"
              checked={retireMode === "delete_all"}
              onChange={() => setRetireMode("delete_all")}
              className="mt-1"
            />
            <span>
              <strong>Delete all unmatched sources</strong> — permanently cascade-deletes check history and clears <code>source_id</code> on linked opportunities.
            </span>
          </label>
          {retireMode === "delete_all" && (
            <label className="mt-2 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-2.5 text-red-950">
              <input type="checkbox" name="confirm_delete_all" value="yes" className="mt-1" />
              <span>I understand deleting unmatched sources permanently removes their check history and unlinks opportunities.</span>
            </label>
          )}
        </fieldset>

        <div className="flex flex-wrap gap-3">
          <button name="intent" value="preview" className={button("secondary")} disabled={pending}>
            Preview sync (dry run)
          </button>
          <button
            name="intent"
            value="apply"
            className={button("accent")}
            disabled={pending || !json.trim()}
          >
            Apply sync
          </button>
        </div>
      </form>

      {state.error && (
        <p role="alert" className="mt-4 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900">
          {state.error}
        </p>
      )}

      {state.applied && (
        <div role="status" className="mt-4 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm text-emerald-950">
          <p className="font-semibold">Source registry sync applied.</p>
          <p className="mt-1">
            Added {state.applied.added} · Updated {state.applied.updated} · Unchanged {state.applied.unchanged} · Paused {state.applied.paused} · Deleted {state.applied.deleted}.
          </p>
        </div>
      )}

      {summary && (
        <div className="mt-5 space-y-4 border-t border-line pt-4 text-sm" aria-live="polite">
          <div>
            <h3 className="font-semibold">
              {state.mode === "apply" ? "Applied sync summary" : "Dry-run preview (no database changes made)"}
            </h3>
            <p className="mt-1 text-muted">
              Submitted {summary.totalSubmitted} ({summary.validCount} valid, {summary.invalidRows.length} invalid) ·
              Add {summary.adds.length} · Update {summary.updates.length} · Unchanged {summary.unchangedCount} ·
              Pause {pauseCount} · Delete {deleteCount}{alreadyPausedCount > 0 ? ` · Already paused ${alreadyPausedCount}` : ""} ·
              Collisions {summary.collisions.length}
            </p>
            {state.mode === "preview" && !canApply && (
              <p className="mt-1 text-red-900">Resolve invalid rows or collisions before applying.</p>
            )}
          </div>

          {summary.invalidRows.length > 0 && (
            <div className="rounded-xl border border-red-300 bg-red-50 p-3 text-red-950">
              <p className="font-semibold">Invalid rows ({summary.invalidRows.length})</p>
              <ul className="mt-1.5 list-disc space-y-1 pl-5">
                {summary.invalidRows.map((row) => (
                  <li key={row.index}>
                    <strong>{row.id}</strong> ({row.name}): {row.errors.join("; ")}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {summary.collisions.length > 0 && (
            <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-amber-950">
              <p className="font-semibold">ID / canonical URL collisions ({summary.collisions.length})</p>
              <ul className="mt-1.5 list-disc space-y-1 pl-5">
                {summary.collisions.map((c) => (
                  <li key={`${c.incomingId}:${c.existingId}`}>
                    Incoming <code>{c.incomingId}</code> vs existing <code>{c.existingId}</code> — {c.reason}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {summary.adds.length > 0 && (
            <details className="rounded-xl border border-line p-3">
              <summary className="cursor-pointer font-medium">Additions ({summary.adds.length})</summary>
              <ul className="mt-2 max-h-56 list-disc space-y-1 overflow-auto pl-5 text-xs">
                {summary.adds.map((a) => (
                  <li key={a.id}><code>{a.id}</code> — {a.name} ({a.source_url})</li>
                ))}
              </ul>
            </details>
          )}

          {summary.updates.length > 0 && (
            <details className="rounded-xl border border-line p-3">
              <summary className="cursor-pointer font-medium">Updates ({summary.updates.length})</summary>
              <ul className="mt-2 max-h-56 list-disc space-y-1 overflow-auto pl-5 text-xs">
                {summary.updates.map((u) => (
                  <li key={u.id}><code>{u.id}</code> — {u.name} (changed: {u.changedFields.join(", ")})</li>
                ))}
              </ul>
            </details>
          )}

          {summary.retirements.length > 0 && (
            <details className="rounded-xl border border-line p-3" open>
              <summary className="cursor-pointer font-medium">Unmatched existing sources ({summary.retirements.length})</summary>
              <ul className="mt-2 max-h-56 list-disc space-y-1 overflow-auto pl-5 text-xs">
                {summary.retirements.map((r) => (
                  <li key={r.id}>
                    <strong>[{r.action}]</strong> <code>{r.id}</code> — {r.name} (status: {r.status}, linked listings: {r.linkedOpportunityCount}, checks: {r.checkCount})
                  </li>
                ))}
              </ul>
            </details>
          )}
        </div>
      )}
    </section>
  );
}
