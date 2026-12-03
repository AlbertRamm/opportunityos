// Staggered re-verification. Pure (no I/O) so the schedule is unit-tested.
//
// Cadence (docs/DATA_OPERATING_MODEL.md "Review cadence"), capped by the 30-day public freshness limit:
//  - deadline within 30 days          → every 7 days
//  - open dated application           → every 14 days
//  - announced window not yet open    → on the opening date (or the 30-day limit if sooner)
//  - rolling admission / anything else→ every 30 days (the public view hides listings older than 30 days)
// Never later than the 30-day limit. Planning spreads due reviews over days at a fixed daily capacity so a batch
// verified on one day (e.g. 133 listings on 2026-11-25) does not all expire together.
import { addDays, daysBetween } from "@/lib/dates";

export const MAX_AGE_DAYS = 30;

export interface ReviewItem {
  id: string;
  title: string;
  organization: string;
  lastVerifiedOn: string; // YYYY-MM-DD
  applicationDeadline: string | null;
  applicationOpenDate: string | null;
  rollingAdmission: boolean;
}

export interface PlannedReview extends ReviewItem {
  dueOn: string; // latest acceptable review date
  reason: string;
  suggestedOn: string; // capacity-levelled day to do it
  late: boolean; // capacity could not fit it before dueOn
}

const min = (a: string, b: string) => (a < b ? a : b);

export function reviewDue(item: ReviewItem, today: string): { dueOn: string; reason: string } {
  const limit = addDays(item.lastVerifiedOn, MAX_AGE_DAYS);
  const d = item.applicationDeadline;
  if (d && d >= today) {
    if (item.applicationOpenDate && item.applicationOpenDate > today) {
      return { dueOn: min(limit, item.applicationOpenDate), reason: "Window opens; confirm it opened as announced" };
    }
    if (daysBetween(today, d) <= 30) return { dueOn: min(limit, addDays(item.lastVerifiedOn, 7)), reason: "Deadline within 30 days: weekly check" };
    return { dueOn: min(limit, addDays(item.lastVerifiedOn, 14)), reason: "Open application: check every 14 days" };
  }
  if (item.rollingAdmission) return { dueOn: limit, reason: "Rolling admission: confirm still accepting" };
  return { dueOn: limit, reason: "30-day freshness limit" };
}

/**
 * Orders by due date (then soonest deadline) and assigns each review a day at most `perDay` reviews per day,
 * starting today. Overdue items are scheduled today first. `late` marks reviews capacity cannot fit by their due date.
 */
export function planReviews(items: ReviewItem[], today: string, perDay: number): PlannedReview[] {
  const withDue = items.map((item) => ({ ...item, ...reviewDue(item, today) }));
  withDue.sort((a, b) => a.dueOn.localeCompare(b.dueOn) ||
    (a.applicationDeadline ?? "9999").localeCompare(b.applicationDeadline ?? "9999") || a.id.localeCompare(b.id));
  const cap = Math.max(1, Math.floor(perDay));
  return withDue.map((item, index) => {
    const suggestedOn = addDays(today, Math.floor(index / cap));
    return { ...item, suggestedOn, late: suggestedOn > item.dueOn && item.dueOn >= today ? true : item.dueOn < today };
  });
}

/** Smallest daily capacity that finishes every review by its due date (for planning a crunch like Dec 25). */
export function capacityNeeded(items: ReviewItem[], today: string): number {
  for (let perDay = 1; perDay <= Math.max(1, items.length); perDay++) {
    if (!planReviews(items, today, perDay).some((p) => p.late && p.dueOn >= today)) return perDay;
  }
  return Math.max(1, items.length);
}
