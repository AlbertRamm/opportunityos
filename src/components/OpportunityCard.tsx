import Link from "next/link";
import { formatDate } from "@/lib/dates";
import { canApplyNow, selectKeyReasons, TYPE_LABELS } from "@/lib/matching/engine";
import type { MatchResult, Opportunity } from "@/lib/matching/types";
import { formatCost, formatLocation, formatPay } from "@/lib/opportunities";
import { MatchBadge } from "./MatchBadge";
import { ReasonList } from "./ReasonList";
import { SaveButton } from "./SaveButton";
import { FeedbackControl } from "./FeedbackControl";
import { button, card } from "./ui";

export function deadlineText(o: Opportunity, m: MatchResult): { text: string; urgent: boolean } {
  const ended = m.matchReasons.timing.find((reason) => reason.code === "program_ended");
  if (ended) return { text: ended.text, urgent: false };
  if (m.deadlineState === "not_yet_open" && o.applicationOpenDate) {
    return { text: `Opens ${formatDate(o.applicationOpenDate)}`, urgent: false };
  }
  if (m.matchReasons.dataQuality.some((reason) => reason.code === "link_broken")) return { text: "Official link not found — check back", urgent: false };
  if (m.deadlineState === "rolling") return { text: "Rolling admission", urgent: false };
  if (!o.applicationDeadline) return { text: "Application window not confirmed", urgent: false };
  const d = formatDate(o.applicationDeadline, { year: false });
  if (m.deadlineState === "passed") return { text: `Closed ${d}`, urgent: false };
  const days = m.daysUntilDeadline ?? 0;
  const rel = days === 0 ? "today" : days === 1 ? "tomorrow" : `in ${days} days`;
  return { text: `Due ${d} (${rel})`, urgent: days <= 7 };
}

export function OpportunityCard({
  opportunity: o,
  match: m,
  saved,
  extra,
  feedback,
  needsConfirmation = false,
}: {
  opportunity: Opportunity;
  match: MatchResult;
  saved: boolean;
  extra?: React.ReactNode;
  /** Dashboard only: offer "Not a good match?" (hidden=true when already marked). */
  feedback?: { hidden: boolean };
  needsConfirmation?: boolean;
}) {
  const dl = deadlineText(o, m);
  const confirmFirst = needsConfirmation || m.status === "likely_match";
  const canApply = canApplyNow(o.applicationUrl, m);
  return (
    <article className={`${card} fade-in p-5 sm:p-6`}>
      <div className="flex flex-wrap items-center gap-2">
        <MatchBadge status={needsConfirmation ? "check_requirement" : m.status} />
        <span className="rounded-full bg-black/5 px-2.5 py-1 text-xs font-medium">{TYPE_LABELS[o.type]}</span>
        {o.isSample && <span className="rounded-full border border-dashed border-amber-500 px-2.5 py-1 text-xs font-medium text-amber-900">Sample data</span>}
        {m.stale && <span className="rounded-full border border-line px-2.5 py-1 text-xs text-muted">Needs recheck</span>}
      </div>
      <h3 className="mt-3 text-lg font-semibold leading-snug">
        <Link href={`/opportunities/${o.id}`} className="hover:underline underline-offset-4">{o.title}</Link>
      </h3>
      <p className="text-sm text-muted">{o.organization}</p>

      <dl className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
        <div><dt className="sr-only">Location</dt><dd>{formatLocation(o)}</dd></div>
        <div><dt className="sr-only">Pay</dt><dd>{formatPay(o)}</dd></div>
        <div><dt className="sr-only">Cost</dt><dd>{formatCost(o)}</dd></div>
        <div><dt className="sr-only">Deadline</dt><dd className={dl.urgent && (!feedback || (m.status === "strong_match" && !needsConfirmation)) ? "font-semibold text-red-800" : ""}>{dl.text}</dd></div>
      </dl>

      <ReasonList reasons={selectKeyReasons(m, feedback ? 2 : 4)} className="mt-4" />
      {extra}

      <div className="mt-5 flex flex-wrap items-center gap-2.5">
        <Link href={`/opportunities/${o.id}`} className={button("primary")}>View details</Link>
        <SaveButton opportunityId={o.id} saved={saved} compact />
        {canApply && (
          <a href={`/go/${o.id}`} target="_blank" rel="noopener noreferrer" className={button("secondary")}>
            {confirmFirst ? "Official requirements" : "Apply"}<span className="sr-only"> on the official site (opens in a new tab)</span> <span aria-hidden>↗</span>
          </a>
        )}
      </div>
      {feedback && <FeedbackControl opportunityId={o.id} hidden={feedback.hidden} />}
    </article>
  );
}
