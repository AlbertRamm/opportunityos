import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import type { OpportunityRow } from "@/lib/opportunities";
import { REVERIFY_AFTER_DAYS } from "@/lib/config";
import { addDays, daysBetween, formatDate, todayET } from "@/lib/dates";
import { TYPE_LABELS } from "@/lib/matching/engine";
import { card } from "@/components/ui";
import { fetchAllPages } from "@/lib/catalog-queries";
import { capacityNeeded, planReviews, type PlannedReview } from "@/lib/reverify";

export const metadata: Metadata = { title: "Admin · Opportunities" };

const VIEWS: [string, string][] = [
  ["live", "Live"],
  ["due", "Review queue"],
  ["unconfirmed", "Window not confirmed"],
  ["needs", "Needs re-verification"],
  ["unverified", "Unverified drafts"],
  ["expired", "Deadline passed"],
  ["archived", "Archived"],
  ["all", "All"],
];

const PAGE = 200;
const LIST_COLUMNS = "id,title,organization,opportunity_type,application_deadline,application_open_date,rolling_admission,verification_status,last_verified_at,is_sample,archived_at";
type ListRow = Pick<OpportunityRow, "id" | "title" | "organization" | "opportunity_type" | "application_deadline" | "application_open_date" | "rolling_admission" | "verification_status" | "last_verified_at" | "is_sample" | "archived_at">;

export default async function AdminHome({ searchParams }: PageProps<"/admin">) {
  const sp = await searchParams;
  const view = typeof sp.view === "string" && VIEWS.some(([k]) => k === sp.view) ? sp.view : "live";
  const page = Math.max(1, Math.min(1000, Number(sp.page) || 1));
  const supabase = await createClient();
  const today = todayET();
  // "Stale" = last verified more than REVERIFY_AFTER_DAYS calendar days before today (same rule as the student flag).
  const staleBefore = `${addDays(today, -REVERIFY_AFTER_DAYS)}T00:00:00Z`;

  // Each view is filtered in the database, so counts and lists stay complete at any catalog size
  // (the old single `select *` stopped at 1,000 rows and dropped the newest drafts first).
  type Query = ReturnType<ReturnType<typeof supabase.from>["select"]>;
  const views: Record<string, (q: Query) => Query> = {
    live: (q) => q.is("archived_at", null).eq("verification_status", "verified").or(`application_deadline.is.null,application_deadline.gte.${today}`),
    due: (q) => q.is("archived_at", null).eq("verification_status", "verified").eq("is_sample", false),
    // Verified but not actionable: no deadline and no documented rolling admission (hidden from the public directory).
    unconfirmed: (q) => q.is("archived_at", null).eq("verification_status", "verified").is("application_deadline", null).eq("rolling_admission", false),
    needs: (q) => q.is("archived_at", null).or(`verification_status.eq.unverified,last_verified_at.is.null,last_verified_at.lt.${staleBefore}`),
    unverified: (q) => q.is("archived_at", null).eq("verification_status", "unverified"),
    expired: (q) => q.is("archived_at", null).lt("application_deadline", today),
    archived: (q) => q.not("archived_at", "is", null),
    all: (q) => q,
  };
  const [list, ...countResults] = await Promise.all([
    views[view](supabase.from("opportunities").select(LIST_COLUMNS))
      .order("application_deadline", { ascending: true, nullsFirst: false }).order("id")
      .range((page - 1) * PAGE, page * PAGE - 1),
    ...VIEWS.map(([k]) => views[k](supabase.from("opportunities").select("id", { count: "exact", head: true }))),
  ]);
  const failed = [list, ...countResults].find((r) => r.error);
  if (failed?.error) throw new Error(failed.error.message);
  const counts = Object.fromEntries(VIEWS.map(([k], i) => [k, countResults[i].count ?? 0]));
  const rows = ((list.data ?? []) as unknown as ListRow[]).map((r) => ({
    id: r.id, title: r.title, organization: r.organization, type: r.opportunity_type, applicationDeadline: r.application_deadline,
    verificationStatus: r.verification_status, lastVerifiedAt: r.last_verified_at, isSample: r.is_sample, archivedAt: r.archived_at,
    rollingAdmission: r.rolling_admission === true,
  }));
  const pages = Math.max(1, Math.ceil(counts[view] / PAGE));

  // Review queue: every verified listing gets a due date (7/14/30-day cadence, never past the 30-day public limit)
  // and a capacity-levelled day, so a batch verified on one day does not expire on one day.
  let queue: PlannedReview[] = [];
  let perDay = 0;
  if (view === "due") {
    const all = await fetchAllPages<ListRow>((from, to) => views.due(supabase.from("opportunities").select(LIST_COLUMNS)).order("id").range(from, to), "review queue");
    const items = all.map((r) => ({
      id: r.id, title: r.title, organization: r.organization, lastVerifiedOn: (r.last_verified_at ?? "1970-01-01").slice(0, 10),
      applicationDeadline: r.application_deadline, applicationOpenDate: r.application_open_date ?? null, rollingAdmission: r.rolling_admission === true,
    }));
    perDay = capacityNeeded(items, today);
    queue = planReviews(items, today, perDay);
  }

  const ageDays = (o: (typeof rows)[number]) => (o.lastVerifiedAt ? daysBetween(o.lastVerifiedAt.slice(0, 10), today) : null);
  const isStale = (o: (typeof rows)[number]) => o.verificationStatus === "verified" && (ageDays(o) === null || ageDays(o)! > REVERIFY_AFTER_DAYS);
  const isExpired = (o: (typeof rows)[number]) => !!o.applicationDeadline && o.applicationDeadline < today;

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-3xl font-semibold tracking-tight">Opportunities</h1>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/sources" className="min-h-11 inline-flex items-center rounded-full border border-line px-4 py-2 text-sm">Source registry</Link>
          <Link href="/admin/feedback" className="min-h-11 inline-flex items-center rounded-full border border-line px-4 py-2 text-sm">Student reports</Link>
          <Link href="/admin/opportunities/new" className="rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white min-h-11 inline-flex items-center">New opportunity</Link>
        </div>
      </div>
      <p className="mt-2 text-sm text-muted">
        Students only see <strong>verified, non-archived</strong> opportunities. A listing is flagged for re-verification after {REVERIFY_AFTER_DAYS} days (set <code>REVERIFY_AFTER_DAYS</code>).
      </p>
      <nav aria-label="Views" className="mt-5 flex flex-wrap gap-2">
        {VIEWS.map(([k, text]) => (
          <Link key={k} href={`/admin?view=${k}`} aria-current={view === k ? "page" : undefined}
            className={`inline-flex min-h-11 items-center rounded-full border px-4 py-2 text-sm ${view === k ? "border-ink bg-ink text-white" : "border-line bg-surface hover:border-ink"}`}>
            {text} <span className="ml-1.5 opacity-70">{counts[k]}</span>
          </Link>
        ))}
      </nav>

      {view === "due" ? (
        <div className={`${card} mt-6 overflow-x-auto`}>
          <p className="px-4 pt-4 text-sm text-muted">
            Re-check each listing against its official page (run <code>npm run launch:fetch</code> on the due URLs first). At <strong>{perDay} per day</strong> every review
            lands on or before its due date. Re-verifying in the editor records the new date.
          </p>
          <table className="mt-2 w-full min-w-[720px] text-left text-sm">
            <caption className="sr-only">Review queue</caption>
            <thead className="border-b border-line text-xs uppercase tracking-wider text-muted">
              <tr><th className="px-4 py-3">Do on</th><th className="px-4 py-3">Due by</th><th className="px-4 py-3">Title</th><th className="px-4 py-3">Why</th></tr>
            </thead>
            <tbody className="divide-y divide-line">
              {queue.length === 0 && <tr><td colSpan={4} className="px-4 py-10 text-center text-muted">Nothing to review.</td></tr>}
              {queue.slice((page - 1) * PAGE, page * PAGE).map((o) => (
                <tr key={o.id}>
                  <td className="px-4 py-3">{formatDate(o.suggestedOn)}</td>
                  <td className={`px-4 py-3 ${o.dueOn <= today ? "font-medium text-red-800" : ""}`}>{formatDate(o.dueOn)}{o.dueOn < today && " (overdue)"}</td>
                  <td className="px-4 py-3">
                    <Link href={`/admin/opportunities/${o.id}`} className="font-medium underline-offset-4 hover:underline">{o.title}</Link>
                    <div className="text-muted">{o.organization}</div>
                  </td>
                  <td className="px-4 py-3">{o.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
      <div className={`${card} mt-6 overflow-x-auto`}>
        <table className="w-full min-w-[720px] text-left text-sm">
          <caption className="sr-only">Opportunities</caption>
          <thead className="border-b border-line text-xs uppercase tracking-wider text-muted">
            <tr><th className="px-4 py-3">Title</th><th className="px-4 py-3">Type</th><th className="px-4 py-3">Deadline</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Last verified</th></tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.length === 0 && <tr><td colSpan={5} className="px-4 py-10 text-center text-muted">Nothing in this view.</td></tr>}
            {rows.map((o) => {
              const age = ageDays(o);
              return (
                <tr key={o.id}>
                  <td className="px-4 py-3">
                    <Link href={`/admin/opportunities/${o.id}`} className="font-medium underline-offset-4 hover:underline">{o.title}</Link>
                    <div className="text-muted">{o.organization} {o.isSample && <span className="ml-1 rounded border border-dashed border-amber-500 px-1.5 text-xs text-amber-900">SAMPLE</span>}</div>
                  </td>
                  <td className="px-4 py-3">{TYPE_LABELS[o.type]}</td>
                  <td className={`px-4 py-3 ${isExpired(o) ? "text-red-800" : ""}`}>{o.applicationDeadline ? formatDate(o.applicationDeadline) : o.rollingAdmission ? "Rolling" : "—"}{isExpired(o) && " (passed)"}</td>
                  <td className="px-4 py-3">
                    {o.archivedAt ? "Archived" : o.verificationStatus === "verified" ? "Verified" : <span className="font-medium text-amber-800">Unverified</span>}
                  </td>
                  <td className="px-4 py-3">
                    {o.lastVerifiedAt ? formatDate(o.lastVerifiedAt.slice(0, 10)) : "—"}
                    {isStale(o) && <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-xs font-medium text-amber-900">STALE{age !== null ? ` · ${age}d` : ""}</span>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      )}
      {pages > 1 && (
        <nav aria-label="Pages" className="mt-4 flex items-center gap-3 text-sm">
          {page > 1 && <Link href={`/admin?view=${view}&page=${page - 1}`} className="underline underline-offset-4">Previous</Link>}
          <span>Page {page} of {pages}</span>
          {page < pages && <Link href={`/admin?view=${view}&page=${page + 1}`} className="underline underline-offset-4">Next</Link>}
        </nav>
      )}
    </>
  );
}
