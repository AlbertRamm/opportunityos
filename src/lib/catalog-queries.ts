// Catalog queries, parameterised by a Supabase client so the exact same code runs in the app (per-request RLS client)
// and in scripts/launch/validate-queries.mts against a local PostgREST. No Next.js imports here.
import type { SupabaseClient } from "@supabase/supabase-js";
import { closedWindowFilter, openWindowFilter, rowToOpportunity, type OpportunityRow } from "@/lib/opportunities";
import { NON_DISCOVERY_TYPES, type Opportunity } from "@/lib/matching/types";

/** Columns the student pages and the matching engine read (keep in sync with OpportunityRow). */
export const OPPORTUNITY_COLUMNS = [
  "id", "title", "organization", "description", "application_url", "source_url", "source_id", "opportunity_type", "interests",
  "min_age", "max_age", "age_reference_date", "min_grade", "max_grade", "eligible_graduation_years", "allowed_states",
  "residency_scope", "residency_notes", "allowed_zips", "allowed_counties", "allowed_schools", "citizenship_requirement",
  "min_gpa", "schedule_period", "additional_eligibility_notes", "unstructured_requirements", "application_instructions",
  "attested_requirements", "location_name", "location_city", "location_state", "location_zip", "location_lat", "location_lng",
  "work_mode", "is_paid", "compensation_description", "cost_status", "cost_min", "cost_max", "cost_description",
  "application_open_date", "application_deadline", "rolling_admission", "application_url_status", "program_start_date", "program_end_date", "verification_status",
  "last_verified_at", "is_sample", "archived_at", "created_at", "updated_at",
].join(",");

/** PostgREST returns at most this many rows per request (Supabase default `max_rows`). */
export const PAGE_SIZE = 1000;

/**
 * Reads every page of a query. A single request silently stops at PAGE_SIZE rows, which used to drop real matches
 * (and saved items) once the table grew past it. The query must have a total order so pages never overlap.
 */
export async function fetchAllPages<T>(page: (from: number, to: number) => PromiseLike<{ data: unknown; error: { message: string } | null }>, what: string): Promise<T[]> {
  const out: T[] = [];
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await page(from, from + PAGE_SIZE - 1);
    if (error) throw new Error(`Could not load ${what}: ${error.message}`);
    const rows = (data as T[] | null) ?? [];
    out.push(...rows);
    if (rows.length < PAGE_SIZE) return out;
  }
}

/**
 * Student-visible listings whose application and program windows have not ended (`today` in America/New_York).
 * Exactly the rows the engine would not mark "closed" by date, so filtering them in the database changes no match,
 * label, explanation or order; it only stops every visit from downloading every past cycle.
 * The verified/not-archived filter repeats RLS so an admin's own dashboard also excludes drafts.
 */
export async function listOpenOpportunities(supabase: SupabaseClient, today: string): Promise<Opportunity[]> {
  const rows = await fetchAllPages<OpportunityRow>((from, to) => supabase.from("opportunities").select(OPPORTUNITY_COLUMNS)
    .eq("is_sample", false).eq("verification_status", "verified").is("archived_at", null)
    .not("opportunity_type", "in", `(${NON_DISCOVERY_TYPES.join(",")})`)
    .or(openWindowFilter(today))
    .order("application_deadline", { ascending: true, nullsFirst: false }).order("id")
    .range(from, to), "opportunities");
  return rows.map(rowToOpportunity);
}

/** Most recently closed listings, for the dashboard's explicit "Closed" filter only. */
export async function listRecentlyClosedOpportunities(supabase: SupabaseClient, today: string, limit = 200): Promise<Opportunity[]> {
  const { data, error } = await supabase.from("opportunities").select(OPPORTUNITY_COLUMNS)
    .eq("is_sample", false).eq("verification_status", "verified").is("archived_at", null)
    .not("opportunity_type", "in", `(${NON_DISCOVERY_TYPES.join(",")})`)
    .or(closedWindowFilter(today))
    .order("application_deadline", { ascending: false, nullsFirst: false }).order("id")
    .limit(limit);
  if (error) throw new Error(`Could not load opportunities: ${error.message}`);
  return ((data as unknown as OpportunityRow[] | null) ?? []).map(rowToOpportunity);
}

/** Student-visible listings by id (the saved page needs only what the student saved, open or closed). */
export async function listOpportunitiesByIds(supabase: SupabaseClient, ids: string[]): Promise<Opportunity[]> {
  const valid = [...new Set(ids)].filter((id) => /^[0-9a-f-]{36}$/i.test(id));
  if (!valid.length) return [];
  const out: Opportunity[] = [];
  for (let i = 0; i < valid.length; i += 200) { // keeps the request URL short
    const { data, error } = await supabase.from("opportunities").select(OPPORTUNITY_COLUMNS)
      .eq("is_sample", false).eq("verification_status", "verified").is("archived_at", null)
      .in("id", valid.slice(i, i + 200));
    if (error) throw new Error(`Could not load your saved opportunities: ${error.message}`);
    out.push(...((data as unknown as OpportunityRow[] | null) ?? []).map(rowToOpportunity));
  }
  return out;
}

