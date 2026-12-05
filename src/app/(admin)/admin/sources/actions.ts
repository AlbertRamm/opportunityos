"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { fetchAllPages, requireAdmin } from "@/lib/data";
import { str } from "@/lib/forms";
import {
  parseSourceRegistryJson,
  planSourceSync,
  type ExistingSourceSummary,
  type RetireMode,
  type SourceRole,
  type SourceStatus,
  type SourceSyncRecord,
} from "@/lib/source-sync";

export interface SourceSyncSummary {
  totalSubmitted: number;
  validCount: number;
  invalidRows: { index: number; id: string; name: string; errors: string[] }[];
  adds: { id: string; name: string; source_url: string }[];
  updates: { id: string; name: string; source_url: string; changedFields: string[] }[];
  unchangedCount: number;
  collisions: {
    incomingId: string;
    incomingName: string;
    incomingUrl: string;
    existingId: string;
    existingUrl: string;
    reason: string;
  }[];
  retirements: {
    id: string;
    name: string;
    source_url: string;
    status: SourceStatus;
    action: "pause" | "delete" | "already_paused";
    linkedOpportunityCount: number;
    checkCount: number;
  }[];
}

export interface SourceSyncState {
  error?: string;
  mode?: "preview" | "apply";
  retireMode?: RetireMode;
  summary?: SourceSyncSummary;
  applied?: {
    added: number;
    updated: number;
    unchanged: number;
    paused: number;
    deleted: number;
  };
}

const CHUNK_SIZE = 50;

function parseRetireMode(raw: string): RetireMode {
  if (raw === "delete_unlinked" || raw === "delete_all") return raw;
  return "pause";
}

function chunks<T>(items: T[], size = CHUNK_SIZE): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}

function countBySourceId(rows: { source_id: string | null }[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const row of rows) {
    if (!row.source_id) continue;
    counts.set(row.source_id, (counts.get(row.source_id) ?? 0) + 1);
  }
  return counts;
}

export async function recordSourceCheck(formData: FormData): Promise<void> {
  await requireAdmin();
  const sourceId = String(formData.get("source_id") ?? "");
  const outcome = String(formData.get("outcome") ?? "");
  const notes = String(formData.get("notes") ?? "").trim().slice(0, 2000);
  const httpStatusInput = String(formData.get("http_status") ?? "").trim();
  const httpStatus = httpStatusInput ? Number(httpStatusInput) : null;
  if (!/^[a-z0-9][a-z0-9-]{1,79}$/.test(sourceId)) throw new Error("Invalid source ID.");
  if (!["unchanged", "changed", "unavailable", "next_cycle_not_posted"].includes(outcome)) throw new Error("Invalid check outcome.");
  if (httpStatus !== null && (!Number.isInteger(httpStatus) || httpStatus < 100 || httpStatus > 599)) throw new Error("Invalid HTTP status.");

  const supabase = await createClient();
  const { error } = await supabase.rpc("record_opportunity_source_check", {
    p_source_id: sourceId,
    p_outcome: outcome,
    p_http_status: httpStatus,
    p_notes: notes,
  });
  if (error) throw new Error(error.message);

  revalidatePath("/admin/sources");
  revalidatePath("/admin");
  revalidatePath("/browse");
}

interface ExistingSourceRow {
  id: string;
  name: string;
  owner: string;
  source_url: string;
  source_role: SourceRole;
  regions: string[];
  opportunity_types: string[];
  notes: string;
  review_interval_days: number;
  status: SourceStatus;
}

/**
 * Admin-only. Previews or applies a JSON source-registry sync against `public.opportunity_sources`,
 * matching by both `id` and canonical URL so collisions are surfaced before any write.
 */
export async function syncSourceRegistry(_prev: SourceSyncState, fd: FormData): Promise<SourceSyncState> {
  await requireAdmin();
  const json = str(fd, "json");
  const mode = str(fd, "intent") === "apply" ? "apply" : "preview";
  const retireMode = parseRetireMode(str(fd, "retire_mode"));
  const confirmDeleteAll = str(fd, "confirm_delete_all") === "yes";

  if (!json) return { error: "Upload or paste a source registry JSON file.", retireMode };
  const parsed = parseSourceRegistryJson(json);
  if (!parsed.ok) return { error: parsed.error, retireMode };

  const invalidRows = parsed.items
    .filter((item) => item.errors.length > 0)
    .map((item) => ({ index: item.index, id: item.id, name: item.name, errors: item.errors }));
  const validRecords = parsed.items
    .map((item) => item.row)
    .filter((row): row is SourceSyncRecord => row !== null);

  const supabase = await createClient();
  let existingRows: ExistingSourceRow[];
  let opportunityLinks: Map<string, number>;
  let checkCounts: Map<string, number>;

  try {
    const [sources, oppRows, checkRows] = await Promise.all([
      fetchAllPages<ExistingSourceRow>((from, to) =>
        supabase
          .from("opportunity_sources")
          .select("id,name,owner,source_url,source_role,regions,opportunity_types,notes,review_interval_days,status")
          .order("id")
          .range(from, to), "opportunity sources"),
      fetchAllPages<{ source_id: string | null }>((from, to) =>
        supabase
          .from("opportunities")
          .select("source_id")
          .not("source_id", "is", null)
          .order("id")
          .range(from, to), "opportunity source links"),
      fetchAllPages<{ source_id: string }>((from, to) =>
        supabase
          .from("opportunity_source_checks")
          .select("source_id")
          .order("id")
          .range(from, to), "source check counts"),
    ]);
    existingRows = sources;
    opportunityLinks = countBySourceId(oppRows);
    checkCounts = countBySourceId(checkRows);
  } catch (e) {
    return { error: `Could not load current source registry: ${(e as Error).message}`, retireMode };
  }

  const existing: ExistingSourceSummary[] = existingRows.map((row) => ({
    ...row,
    linkedOpportunityCount: opportunityLinks.get(row.id) ?? 0,
    checkCount: checkCounts.get(row.id) ?? 0,
  }));

  const plan = planSourceSync(validRecords, existing, retireMode);
  const summary: SourceSyncSummary = {
    totalSubmitted: parsed.items.length,
    validCount: validRecords.length,
    invalidRows,
    adds: plan.adds.map((r) => ({ id: r.id, name: r.name, source_url: r.source_url })),
    updates: plan.updates.map((u) => ({
      id: u.row.id,
      name: u.row.name,
      source_url: u.row.source_url,
      changedFields: u.changedFields,
    })),
    unchangedCount: plan.unchanged.length,
    collisions: plan.collisions.map((c) => ({
      incomingId: c.incoming.id,
      incomingName: c.incoming.name,
      incomingUrl: c.incoming.source_url,
      existingId: c.existingId,
      existingUrl: c.existingUrl,
      reason: c.reason,
    })),
    retirements: plan.retirements.map((r) => ({
      id: r.existing.id,
      name: r.existing.name,
      source_url: r.existing.source_url,
      status: r.existing.status,
      action: r.action,
      linkedOpportunityCount: r.linkedOpportunityCount,
      checkCount: r.checkCount,
    })),
  };

  if (mode === "preview") {
    return { mode: "preview", retireMode, summary };
  }
  if (invalidRows.length > 0) {
    return { error: "Fix invalid rows before applying the sync.", mode: "preview", retireMode, summary };
  }
  if (plan.collisions.length > 0) {
    return { error: "Resolve ID/URL collisions before applying the sync.", mode: "preview", retireMode, summary };
  }
  if (retireMode === "delete_all" && !confirmDeleteAll) {
    return { error: "Confirm permanent deletion before deleting sources that may have check history or linked listings.", mode: "preview", retireMode, summary };
  }

  const toUpsert = [...plan.adds, ...plan.updates.map((u) => u.row)];
  for (const batch of chunks(toUpsert)) {
    const { error } = await supabase.from("opportunity_sources").upsert(batch, { onConflict: "id" });
    if (error) return { error: `Failed to upsert sources: ${error.message}`, mode: "preview", retireMode, summary };
  }

  const pauseIds = plan.retirements.filter((r) => r.action === "pause").map((r) => r.existing.id);
  for (const batch of chunks(pauseIds)) {
    const { error } = await supabase.from("opportunity_sources").update({ status: "paused" }).in("id", batch);
    if (error) return { error: `Failed to pause retired sources: ${error.message}`, mode: "preview", retireMode, summary };
  }

  const deleteIds = plan.retirements.filter((r) => r.action === "delete").map((r) => r.existing.id);
  for (const batch of chunks(deleteIds)) {
    const { error } = await supabase.from("opportunity_sources").delete().in("id", batch);
    if (error) return { error: `Failed to delete retired sources: ${error.message}`, mode: "preview", retireMode, summary };
  }

  revalidatePath("/admin/sources");
  revalidatePath("/admin");
  revalidatePath("/admin/opportunities/new");

  return {
    mode: "apply",
    retireMode,
    summary,
    applied: {
      added: plan.adds.length,
      updated: plan.updates.length,
      unchanged: plan.unchanged.length,
      paused: pauseIds.length,
      deleted: deleteIds.length,
    },
  };
}
