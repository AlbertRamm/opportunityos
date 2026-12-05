// Pure parsing and diff-planning for the admin source registry sync. No I/O so it is unit-tested.
import { urlKey } from "@/lib/evidence-check";
import { safeHttpUrl } from "@/lib/opportunities";

export const MAX_SOURCE_SYNC = 500;

export const SOURCE_ROLES = [
  "official_program",
  "official_sponsor",
  "official_application_portal",
  "official_directory",
  "discovery_only",
] as const;
export type SourceRole = (typeof SOURCE_ROLES)[number];

export const SOURCE_STATUSES = ["active", "watch", "paused"] as const;
export type SourceStatus = (typeof SOURCE_STATUSES)[number];

export type RetireMode = "pause" | "delete_unlinked" | "delete_all";

export interface SourceSyncRecord {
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

export interface ExistingSourceSummary extends SourceSyncRecord {
  linkedOpportunityCount?: number;
  checkCount?: number;
}

export interface ParsedSourceItem {
  index: number;
  id: string;
  name: string;
  row: SourceSyncRecord | null;
  errors: string[];
}

export type ParseSourceResult =
  | { ok: false; error: string }
  | { ok: true; items: ParsedSourceItem[] };

export interface SourceCollision {
  incoming: SourceSyncRecord;
  existingId: string;
  existingUrl: string;
  exactUrlConflict: boolean;
  reason: string;
}

export interface SourceUpdatePlan {
  row: SourceSyncRecord;
  previous: ExistingSourceSummary;
  changedFields: string[];
}

export interface SourceRetirementPlan {
  existing: ExistingSourceSummary;
  action: "pause" | "delete" | "already_paused";
  linkedOpportunityCount: number;
  checkCount: number;
}

export interface SourceSyncPlan {
  adds: SourceSyncRecord[];
  updates: SourceUpdatePlan[];
  unchanged: SourceSyncRecord[];
  collisions: SourceCollision[];
  retirements: SourceRetirementPlan[];
}

const ID_RE = /^[a-z0-9][a-z0-9-]{1,79}$/;
const ROLE_SET = new Set<string>(SOURCE_ROLES);
const STATUS_SET = new Set<string>(SOURCE_STATUSES);
const CADENCE_DAYS: Record<string, number> = {
  weekly: 7,
  biweekly: 14,
  monthly: 30,
  quarterly: 90,
  semiannual: 180,
  annual: 365,
};

function strVal(v: unknown): string {
  return typeof v === "string" ? v.trim() : "";
}

function strArray(v: unknown): string[] | null {
  if (v === undefined || v === null) return [];
  if (!Array.isArray(v)) return null;
  const out: string[] = [];
  for (const item of v) {
    if (typeof item !== "string") return null;
    const trimmed = item.trim();
    if (trimmed) out.push(trimmed);
  }
  return out;
}

function resolveInterval(rawInterval: unknown, rawCadence: unknown): number | null {
  if (rawInterval !== undefined && rawInterval !== null && rawInterval !== "") {
    const n = typeof rawInterval === "number" ? rawInterval : Number(rawInterval);
    return Number.isInteger(n) && n >= 1 && n <= 365 ? n : null;
  }
  const cadence = strVal(rawCadence).toLowerCase();
  if (cadence) return CADENCE_DAYS[cadence] ?? null;
  return 30;
}

function extractSourceArray(parsed: unknown): unknown[] | null {
  if (Array.isArray(parsed)) return parsed;
  if (parsed && typeof parsed === "object") {
    const obj = parsed as Record<string, unknown>;
    if (Array.isArray(obj.sources)) return obj.sources;
    if (Array.isArray(obj.qualified)) return obj.qualified;
  }
  return null;
}

/** Parses `dmv.json` (`{ sources }`), `rebuild-candidates.json` (`{ qualified }`), or a raw JSON array. */
export function parseSourceRegistryJson(raw: string): ParseSourceResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch (e) {
    return { ok: false, error: `Invalid JSON: ${(e as Error).message}` };
  }
  const list = extractSourceArray(parsed);
  if (!list) {
    return { ok: false, error: 'Expected a JSON array or an object with a "sources" or "qualified" array.' };
  }
  if (list.length === 0) return { ok: false, error: "Source list is empty." };
  if (list.length > MAX_SOURCE_SYNC) {
    return { ok: false, error: `Max ${MAX_SOURCE_SYNC} sources per sync (got ${list.length}).` };
  }

  const seenIds = new Set<string>();
  const seenUrls = new Set<string>();
  const items: ParsedSourceItem[] = [];

  for (let index = 0; index < list.length; index++) {
    const rawItem = list[index];
    const rec = (rawItem && typeof rawItem === "object" && !Array.isArray(rawItem) ? rawItem : {}) as Record<string, unknown>;
    const errors: string[] = [];

    const id = strVal(rec.id);
    const name = strVal(rec.name);
    const owner = strVal(rec.owner);
    const rawUrl = strVal(rec.source_url) || strVal(rec.url);
    const sourceRole = strVal(rec.source_role);
    const regions = strArray(rec.regions !== undefined ? rec.regions : rec.region);
    const opportunityTypes = strArray(rec.opportunity_types !== undefined ? rec.opportunity_types : rec.types);
    const notes = strVal(rec.notes);
    const reviewInterval = resolveInterval(rec.review_interval_days, rec.review_cadence);
    const rawStatus = strVal(rec.status) || "watch";

    if (!ID_RE.test(id)) errors.push("id: must be 2-80 lowercase letters, digits, or hyphens starting with a letter/digit");
    if (!name || name.length > 200) errors.push("name: required (1-200 characters)");
    if (!owner || owner.length > 200) errors.push("owner: required (1-200 characters)");
    if (!rawUrl || !safeHttpUrl(rawUrl)) errors.push("source_url: must be a valid http(s) URL");
    if (!ROLE_SET.has(sourceRole)) errors.push(`source_role: must be one of ${SOURCE_ROLES.join(", ")}`);
    if (!regions) errors.push("regions: must be an array of strings");
    if (!opportunityTypes) errors.push("opportunity_types: must be an array of strings");
    if (reviewInterval === null) errors.push("review_interval_days: must be an integer between 1 and 365");
    if (!STATUS_SET.has(rawStatus)) errors.push(`status: must be one of ${SOURCE_STATUSES.join(", ")}`);

    if (id && seenIds.has(id)) errors.push(`id: duplicate "${id}" in submitted JSON`);
    if (id) seenIds.add(id);

    const canonical = rawUrl && safeHttpUrl(rawUrl) ? urlKey(rawUrl) : null;
    if (canonical && seenUrls.has(canonical)) errors.push(`source_url: duplicate canonical URL "${canonical}" in submitted JSON`);
    if (canonical) seenUrls.add(canonical);

    const row: SourceSyncRecord | null = errors.length === 0
      ? {
          id,
          name,
          owner,
          source_url: rawUrl,
          source_role: sourceRole as SourceRole,
          regions: regions!,
          opportunity_types: opportunityTypes!,
          notes,
          review_interval_days: reviewInterval!,
          status: rawStatus as SourceStatus,
        }
      : null;

    items.push({
      index,
      id: id || `#${index + 1}`,
      name: name || id || `#${index + 1}`,
      row,
      errors,
    });
  }

  return { ok: true, items };
}

function sameStringArray(a: string[], b: string[]): boolean {
  return a.length === b.length && a.every((v, i) => v === b[i]);
}

function changedSourceFields(next: SourceSyncRecord, prev: ExistingSourceSummary): string[] {
  const changed: string[] = [];
  if (next.name !== prev.name) changed.push("name");
  if (next.owner !== prev.owner) changed.push("owner");
  if (next.source_url !== prev.source_url) changed.push("source_url");
  if (next.source_role !== prev.source_role) changed.push("source_role");
  if (!sameStringArray(next.regions, prev.regions)) changed.push("regions");
  if (!sameStringArray(next.opportunity_types, prev.opportunity_types)) changed.push("opportunity_types");
  if (next.notes !== prev.notes) changed.push("notes");
  if (next.review_interval_days !== prev.review_interval_days) changed.push("review_interval_days");
  if (next.status !== prev.status) changed.push("status");
  return changed;
}

/**
 * Compares incoming validated sources against existing database rows by both `id` and canonical URL.
 * Any ID/URL mismatch across rows is flagged as a collision instead of silently overwriting or failing.
 */
export function planSourceSync(
  incoming: SourceSyncRecord[],
  existing: ExistingSourceSummary[],
  retireMode: RetireMode,
): SourceSyncPlan {
  const existingById = new Map<string, ExistingSourceSummary>();
  const existingByUrlKey = new Map<string, ExistingSourceSummary[]>();

  for (const row of existing) {
    existingById.set(row.id, row);
    const key = urlKey(row.source_url);
    const bucket = existingByUrlKey.get(key) ?? [];
    bucket.push(row);
    existingByUrlKey.set(key, bucket);
  }

  const incomingIds = new Set(incoming.map((r) => r.id));
  const collidedExistingIds = new Set<string>();
  const adds: SourceSyncRecord[] = [];
  const updates: SourceUpdatePlan[] = [];
  const unchanged: SourceSyncRecord[] = [];
  const collisions: SourceCollision[] = [];

  for (const row of incoming) {
    const byId = existingById.get(row.id);
    const urlMatches = (existingByUrlKey.get(urlKey(row.source_url)) ?? []).filter((m) => m.id !== row.id);

    if (urlMatches.length > 0) {
      for (const match of urlMatches) {
        collidedExistingIds.add(match.id);
        const exactUrlConflict = match.source_url === row.source_url;
        collisions.push({
          incoming: row,
          existingId: match.id,
          existingUrl: match.source_url,
          exactUrlConflict,
          reason: exactUrlConflict
            ? `URL already belongs to existing source "${match.id}" (unique source_url conflict).`
            : `Canonical URL matches existing source "${match.id}" (${match.source_url}).`,
        });
      }
      continue;
    }

    if (byId) {
      const changedFields = changedSourceFields(row, byId);
      if (changedFields.length === 0) unchanged.push(row);
      else updates.push({ row, previous: byId, changedFields });
    } else {
      adds.push(row);
    }
  }

  const retirements: SourceRetirementPlan[] = [];
  for (const old of existing) {
    if (incomingIds.has(old.id) || collidedExistingIds.has(old.id)) continue;
    const linkedOpportunityCount = old.linkedOpportunityCount ?? 0;
    const checkCount = old.checkCount ?? 0;
    const hasHistoryOrLinks = linkedOpportunityCount > 0 || checkCount > 0;

    let action: SourceRetirementPlan["action"];
    if (retireMode === "delete_all") {
      action = "delete";
    } else if (retireMode === "delete_unlinked" && !hasHistoryOrLinks) {
      action = "delete";
    } else {
      action = old.status === "paused" ? "already_paused" : "pause";
    }

    retirements.push({
      existing: old,
      action,
      linkedOpportunityCount,
      checkCount,
    });
  }

  return { adds, updates, unchanged, collisions, retirements };
}
