import { card, button, input, label } from "@/components/ui";
import { formatDate, todayET } from "@/lib/dates";
import { TYPE_LABELS } from "@/lib/matching/engine";
import type { Lookout } from "@/lib/next-year-lookouts";
import { safeHttpUrl } from "@/lib/opportunities";

export const LOOKOUTS_TITLE = "Next Year Lookouts";

type Filters = Record<string, string | string[] | undefined>;

export function NextYearLookouts({ programs, filters = {} }: { programs: Lookout[]; filters?: Filters }) {
  const today = todayET();
  const types = [...new Set(programs.map(({ opportunity_type }) => opportunity_type))].sort();
  const selectedType = types.find((type) => type === filters.type) ?? "";
  const query = typeof filters.q === "string" ? filters.q.trim().slice(0, 80) : "";
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  const results = programs.filter((program) => {
    const text = `${program.program_name} ${program.organization}`.toLowerCase();
    return (!selectedType || selectedType === program.opportunity_type) && terms.every((term) => text.includes(term));
  });

  return (
    <section aria-labelledby="lookouts-title">
      <h1 id="lookouts-title" className="text-3xl font-bold tracking-tight sm:text-4xl">{LOOKOUTS_TITLE}</h1>
      <p className="mt-2 max-w-2xl text-muted">
        Plan ahead for recurring programs and competitions. Check the organizer’s site for current dates and eligibility.
      </p>
      <form method="get" className="mt-5 flex flex-wrap items-end gap-3" aria-label="Filter next application cycles">
        <div className="min-w-44 flex-1">
          <label htmlFor="lookout-search" className={label}>Search programs</label>
          <input id="lookout-search" name="q" type="search" maxLength={80} defaultValue={query} className={input} />
        </div>
        <div>
          <label htmlFor="lookout-type" className={label}>Program type</label>
          <select id="lookout-type" name="type" defaultValue={selectedType} className={input}>
            <option value="">All types</option>
            {types.map((type) => <option key={type} value={type}>{TYPE_LABELS[type]}</option>)}
          </select>
        </div>
        <button className={button("secondary")}>Apply filters</button>
      </form>
      <p className="mt-5 text-sm text-muted">{results.length} {results.length === 1 ? "program" : "programs"}</p>
      {results.length === 0 && (
        <p className="mt-3">{programs.length ? "No programs match these filters." : "No programs have been reviewed for a next cycle yet."}</p>
      )}
      <ul className="mt-3 grid gap-4 sm:grid-cols-2">
        {results.map((program) => {
          const officialUrl = safeHttpUrl(program.evidence_url);
          return (
            <li key={program.id} className={`${card} flex flex-col gap-4 p-5`}>
              <div>
                <p className="text-sm text-muted">{program.organization} · {TYPE_LABELS[program.opportunity_type]}</p>
                <h2 className="mt-1 text-xl font-semibold leading-snug">{program.program_name}</h2>
              </div>
              <dl className="grid gap-3 border-t border-line pt-4 text-sm">
                <div>
                  <dt className="font-semibold">{program.confirmed ? "Organizer-announced timing" : "Likely to return"}</dt>
                  <dd className="mt-1 leading-relaxed text-muted">{program.cycle_note}</dd>
                </div>
                {program.recorded_deadline && program.recorded_deadline < today && (
                  <div>
                    <dt className="font-semibold">Last recorded deadline</dt>
                    <dd className="mt-1 text-muted">{formatDate(program.recorded_deadline)}</dd>
                  </div>
                )}
                <div>
                  <dt className="font-semibold">How to prepare</dt>
                  <dd className="mt-1 leading-relaxed text-muted">{program.preparation}</dd>
                </div>
              </dl>
              {officialUrl && (
                <a href={officialUrl} target="_blank" rel="noreferrer"
                  aria-label={`Official program website for ${program.program_name} (opens in a new tab)`}
                  className="mt-auto inline-flex min-h-11 items-center self-start text-sm font-semibold text-accent hover:underline">
                  Official program website <span aria-hidden="true" className="ml-1">↗</span>
                </a>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
