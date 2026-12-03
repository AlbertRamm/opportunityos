import type { AttestedRequirement, CitizenshipRequirement, CostStatus, Opportunity, OpportunityType, ResidencyScope, SchedulePeriod, WorkMode } from "@/lib/matching/types";

/** snake_case row as returned by PostgREST (hand-written; keep in sync with the migration). */
export interface OpportunityRow {
  id: string;
  title: string;
  organization: string;
  description: string;
  application_url: string | null;
  source_url: string | null;
  source_id: string | null;
  opportunity_type: OpportunityType;
  interests: string[];
  min_age: number | null;
  max_age: number | null;
  age_reference_date: string | null;
  min_grade: number | null;
  max_grade: number | null;
  eligible_graduation_years: number[];
  allowed_states: string[];
  residency_scope: ResidencyScope | null;
  residency_notes: string | null;
  allowed_zips: string[];
  allowed_counties: string[];
  allowed_schools: string[] | null;
  citizenship_requirement: CitizenshipRequirement | null;
  min_gpa: number | string | null;
  schedule_period: SchedulePeriod | null;
  additional_eligibility_notes: string | null;
  unstructured_requirements: string[];
  application_instructions: string[] | null;
  attested_requirements: AttestedRequirement[] | null;
  location_name: string | null;
  location_city: string | null;
  location_state: string | null;
  location_zip: string | null;
  location_lat: number | string | null;
  location_lng: number | string | null;
  work_mode: WorkMode | null;
  is_paid: boolean | null;
  compensation_description: string | null;
  cost_status: CostStatus | null;
  cost_min: number | string | null;
  cost_max: number | string | null;
  cost_description: string | null;
  application_open_date: string | null;
  application_deadline: string | null;
  rolling_admission?: boolean | null;
  application_url_status?: number | null;
  program_start_date: string | null;
  program_end_date: string | null;
  verification_status: "unverified" | "verified";
  last_verified_at: string | null;
  is_sample: boolean;
  archived_at: string | null;
  created_at: string;
  updated_at: string;
}

const num = (v: number | string | null): number | null => (v === null || v === "" ? null : Number(v));

export function rowToOpportunity(r: OpportunityRow): Opportunity {
  return {
    id: r.id,
    title: r.title,
    organization: r.organization,
    description: r.description,
    applicationUrl: r.application_url,
    sourceUrl: r.source_url,
    sourceId: r.source_id,
    type: r.opportunity_type,
    interests: r.interests ?? [],
    minAge: r.min_age,
    maxAge: r.max_age,
    ageReferenceDate: r.age_reference_date,
    minGrade: r.min_grade,
    maxGrade: r.max_grade,
    eligibleGraduationYears: r.eligible_graduation_years ?? [],
    allowedStates: r.allowed_states ?? [],
    residencyScope: r.residency_scope ?? "unknown",
    residencyNotes: r.residency_notes,
    allowedZips: r.allowed_zips ?? [],
    allowedCounties: r.allowed_counties ?? [],
    allowedSchools: r.allowed_schools ?? [],
    citizenshipRequirement: r.citizenship_requirement,
    minGpa: num(r.min_gpa),
    schedulePeriod: r.schedule_period,
    additionalEligibilityNotes: r.additional_eligibility_notes,
    unstructuredRequirements: r.unstructured_requirements ?? [],
    applicationInstructions: r.application_instructions ?? [],
    attestedRequirements: r.attested_requirements ?? [],
    locationName: r.location_name,
    locationCity: r.location_city,
    locationState: r.location_state,
    locationZip: r.location_zip,
    locationLat: num(r.location_lat),
    locationLng: num(r.location_lng),
    workMode: r.work_mode,
    isPaid: r.is_paid,
    compensationDescription: r.compensation_description,
    costStatus: r.cost_status ?? "unknown",
    costMin: num(r.cost_min),
    costMax: num(r.cost_max),
    costDescription: r.cost_description,
    applicationOpenDate: r.application_open_date,
    applicationDeadline: r.application_deadline,
    rollingAdmission: r.rolling_admission === true,
    applicationUrlStatus: r.application_url_status ?? null,
    programStartDate: r.program_start_date,
    programEndDate: r.program_end_date,
    verificationStatus: r.verification_status,
    lastVerifiedAt: r.last_verified_at,
    isSample: r.is_sample,
    archivedAt: r.archived_at,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

export function formatLocation(o: Opportunity): string {
  const place = [o.locationCity, o.locationState].filter(Boolean).join(", ");
  if (o.workMode === "remote") return place ? `Remote (${place})` : "Remote";
  const base = o.locationName ? (place ? `${o.locationName} · ${place}` : o.locationName) : place || "Location not listed";
  return o.workMode === "hybrid" ? `${base} (hybrid)` : base;
}

export function formatPay(o: Opportunity): string {
  if (o.isPaid === true) return o.compensationDescription ? `Paid · ${o.compensationDescription}` : "Paid";
  if (o.isPaid === false) return o.compensationDescription ? `Unpaid · ${o.compensationDescription}` : "Unpaid";
  return o.compensationDescription ?? "Pay not listed";
}

export function formatCost(o: Opportunity): string {
  if (o.costStatus === "not_applicable") return "Cost not applicable";
  if (o.costStatus === "free") return "Free";
  if (o.costMin !== null && o.costMin !== undefined && o.costMax !== null && o.costMax !== undefined && o.costMin !== o.costMax) {
    return `$${o.costMin.toLocaleString()}–$${o.costMax.toLocaleString()}${o.costDescription ? ` · ${o.costDescription}` : ""}`;
  }
  if (o.costMin !== null && o.costMin !== undefined) return `$${o.costMin.toLocaleString()}${o.costDescription ? ` · ${o.costDescription}` : ""}`;
  if (o.costStatus === "has_fee") return o.costDescription || "Fee applies, amount not listed";
  return o.costDescription || "Cost not listed";
}

/** Only http(s) URLs may ever be linked or redirected to. */
export function safeHttpUrl(u: string | null | undefined): string | null {
  if (!u) return null;
  try {
    const p = new URL(u);
    return p.protocol === "http:" || p.protocol === "https:" ? p.toString() : null;
  } catch {
    return null;
  }
}

/**
 * PostgREST filter: application deadline and program end are both unset or on/after `today`. These are exactly the
 * listings the engine does not mark closed by date ("deadline_passed" / "program_ended"). One nested `or` parameter.
 */
export function openWindowFilter(today: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(today)) throw new Error(`Invalid date: ${today}`);
  return `and(or(application_deadline.is.null,application_deadline.gte.${today}),or(program_end_date.is.null,program_end_date.gte.${today}))`;
}


/**
 * Student-facing timing label from the stored window fields (public pages have no match result).
 * Never implies a listing is open without a current deadline or documented rolling admission.
 */
export function windowLabel(
  w: { application_deadline: string | null; application_open_date?: string | null; rolling_admission?: boolean | null },
  today: string,
  format: (date: string) => string,
): { kind: "open" | "rolling" | "upcoming" | "closed" | "unconfirmed"; text: string } {
  if (w.application_deadline && w.application_deadline < today) return { kind: "closed", text: `Closed ${format(w.application_deadline)}` };
  if (w.application_open_date && w.application_open_date > today) {
    return { kind: "upcoming", text: `Opens ${format(w.application_open_date)}${w.application_deadline ? ` · due ${format(w.application_deadline)}` : ""}` };
  }
  if (w.application_deadline) return { kind: "open", text: `Apply by ${format(w.application_deadline)}` };
  if (w.rolling_admission) return { kind: "rolling", text: "Rolling admission" };
  return { kind: "unconfirmed", text: "Application window not confirmed" };
}

/** Complement of openWindowFilter: application deadline or program end already passed. */
export function closedWindowFilter(today: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(today)) throw new Error(`Invalid date: ${today}`);
  return `application_deadline.lt.${today},program_end_date.lt.${today}`;
}
