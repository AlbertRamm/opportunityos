import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { rowToOpportunity, type OpportunityRow } from "@/lib/opportunities";
import * as queries from "@/lib/catalog-queries";
import { OPPORTUNITY_COLUMNS } from "@/lib/catalog-queries";
import { resolveInterests, type Interest } from "@/lib/interests";
import { REVERIFY_AFTER_DAYS } from "@/lib/config";
import { todayET } from "@/lib/dates";
import { evaluateMatch } from "@/lib/matching/engine";
import { matchDetailsToStudent } from "@/lib/match-details";
import type { Attestation, CollegePlan, GpaScale, GpaWeighting, MatchResult, Opportunity, OpportunityType, PayPreference, StateCode, StudentProfile, WorkModePreference } from "@/lib/matching/types";

// ------------------------------------------------------------------ auth

/** Authoritative (server-verified) user lookup. Deduped within a request. */
export const getUser = cache(async () => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  return data.user;
});

export async function requireUser() {
  const user = await getUser();
  if (!user) redirect("/start");
  return user;
}

export const isAdmin = cache(async (): Promise<boolean> => {
  const user = await getUser();
  if (!user) return false;
  const supabase = await createClient();
  const { data } = await supabase.rpc("is_admin");
  return data === true;
});

export async function requireAdmin() {
  const user = await requireUser();
  if (!(await isAdmin())) redirect("/dashboard");
  return user;
}

// ----------------------------------------------------------------- profile

export interface ProfileRow {
  user_id: string;
  first_name: string;
  birth_date: string;
  grade: number;
  graduation_year: number;
  zip: string;
  state: StateCode;
  school_name: string;
  lat: number | string | null;
  lng: number | string | null;
  interests: string[];
  opportunity_types: OpportunityType[];
  pay_preference: PayPreference;
  work_mode_preference: WorkModePreference;
  max_travel_miles: number;
  available_school_year: boolean;
  available_summer: boolean;
  onboarding_completed_at: string | null;
  email_reminders: boolean;
  // optional Match details (see lib/match-details.ts)
  gpa_value: number | string | null;
  gpa_scale: GpaScale | null;
  gpa_weighting: GpaWeighting | null;
  attest_financial_need: Attestation | null;
  attest_citizenship: Attestation | null;
  college_plan: CollegePlan | null;
}

export const getProfileRow = cache(async (): Promise<ProfileRow | null> => {
  const user = await getUser();
  if (!user) return null;
  const supabase = await createClient();
  const { data } = await supabase.from("profiles").select("*").eq("user_id", user.id).maybeSingle();
  return (data as ProfileRow | null) ?? null;
});

/** Signed-in student with a completed profile, or redirect. */
export async function requireStudent() {
  const user = await requireUser();
  const profile = await getProfileRow();
  if (!profile?.onboarding_completed_at) redirect("/onboarding");
  return { user, profile };
}

export function profileToStudent(p: ProfileRow): StudentProfile {
  return {
    birthDate: p.birth_date,
    grade: p.grade,
    graduationYear: p.graduation_year,
    schoolName: p.school_name,
    state: p.state,
    zip: p.zip,
    lat: p.lat === null ? null : Number(p.lat),
    lng: p.lng === null ? null : Number(p.lng),
    interests: p.interests,
    opportunityTypes: p.opportunity_types,
    payPreference: p.pay_preference,
    workModePreference: p.work_mode_preference,
    maxTravelMiles: p.max_travel_miles,
    availableSchoolYear: p.available_school_year,
    availableSummer: p.available_summer,
    ...matchDetailsToStudent(p),
  };
}

// --------------------------------------------------------------- reference

export type { Interest };

export const getInterests = cache(async (): Promise<Interest[]> => {
  const supabase = await createClient();
  const { data, error } = await supabase.from("interests").select("slug,label").eq("active", true).order("sort_order");
  if (error) console.error("[interests] query failed, using built-in list:", error.message);
  else if (!data?.length) console.error("[interests] table is empty, using built-in list. Run the ensure_interests migration.");
  return resolveInterests(data as Interest[] | null);
});

export function labelMap(interests: Interest[]): Record<string, string> {
  return Object.fromEntries(interests.map((i) => [i.slug, i.label]));
}

// ----------------------------------------------------------- opportunities

export { fetchAllPages, OPPORTUNITY_COLUMNS, PAGE_SIZE } from "@/lib/catalog-queries";

/** Open-window listings visible to this user (see catalog-queries). */
export async function listOpenOpportunities(today: string = todayET()): Promise<Opportunity[]> {
  return queries.listOpenOpportunities(await createClient(), today);
}

/** Most recently closed listings, for the dashboard's "Closed" filter only. */
export async function listRecentlyClosedOpportunities(today: string = todayET(), limit = 200): Promise<Opportunity[]> {
  return queries.listRecentlyClosedOpportunities(await createClient(), today, limit);
}

/** The saved page needs only what the student saved, open or closed. */
export async function listOpportunitiesByIds(ids: string[]): Promise<Opportunity[]> {
  return queries.listOpportunitiesByIds(await createClient(), ids);
}

export async function getOpportunity(id: string): Promise<Opportunity | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const supabase = await createClient();
  const { data } = await supabase.from("opportunities").select(OPPORTUNITY_COLUMNS).eq("id", id).eq("is_sample", false).maybeSingle();
  return data ? rowToOpportunity(data as unknown as OpportunityRow) : null;
}

export interface Matched {
  opportunity: Opportunity;
  match: MatchResult;
}

export function matchAll(profile: ProfileRow, opps: Opportunity[], interests: Interest[]): Matched[] {
  const student = profileToStudent(profile);
  const today = todayET();
  const interestLabels = labelMap(interests);
  return opps.map((opportunity) => ({
    opportunity,
    match: evaluateMatch(student, opportunity, { today, reverifyAfterDays: REVERIFY_AFTER_DAYS, interestLabels }),
  }));
}

// ---------------------------------------------------- student ↔ opportunity

export { STATUS_LABELS, type ApplicationStatus } from "@/lib/status";
import type { ApplicationStatus } from "@/lib/status";

export interface StudentOpportunityRow {
  opportunity_id: string;
  saved_title: string | null;
  saved_organization: string | null;
  saved_at: string | null;
  apply_clicked_at: string | null;
  status: ApplicationStatus | null;
  status_updated_at: string | null;
}

export async function listStudentOpportunities(): Promise<StudentOpportunityRow[]> {
  const user = await getUser();
  if (!user) return [];
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("student_opportunities")
    .select("opportunity_id,saved_title,saved_organization,saved_at,apply_clicked_at,status,status_updated_at")
    .eq("user_id", user.id);
  if (error) throw new Error(`Could not load your saved opportunities: ${error.message}`);
  return (data as StudentOpportunityRow[] | null) ?? [];
}

/** Opportunity ids this student marked "Not a good match" (hidden from their dashboard; they can undo). */
export async function listFeedbackIds(): Promise<Set<string>> {
  const user = await getUser();
  if (!user) return new Set();
  const supabase = await createClient();
  const { data, error } = await supabase.from("match_feedback").select("opportunity_id,reason").eq("user_id", user.id);
  if (error) throw new Error(`Could not load your feedback: ${error.message}`);
  const reports = new Set(["eligibility_wrong", "info_outdated"]);
  return new Set((data ?? []).filter((r: { reason: string }) => !reports.has(r.reason)).map((r: { opportunity_id: string }) => r.opportunity_id));
}
