import { card } from "@/components/ui";
import { nextYearLookouts } from "@/lib/next-year-lookouts";

export const LOOKOUTS_TITLE = "Next Year Lookouts";

export function NextYearLookouts() {
  return (
    <section aria-labelledby="lookouts-title">
      <h1 id="lookouts-title" className="text-3xl font-bold tracking-tight sm:text-4xl">{LOOKOUTS_TITLE}</h1>
      <p className="mt-2 max-w-2xl text-muted">
        Plan ahead for programs that are likely to return, even if you missed the last deadline.
        Use each organizer’s website to confirm current dates and eligibility before applying.
      </p>
      <ul className="mt-7 grid gap-4 sm:grid-cols-2">
        {nextYearLookouts.map((program) => (
          <li key={program.officialUrl} className={`${card} flex flex-col gap-4 p-5`}>
            <div>
              <p className="text-sm text-muted">{program.organization}</p>
              <h2 className="mt-1 text-xl font-semibold leading-snug">{program.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">{program.description}</p>
            </div>
            <dl className="grid gap-3 border-t border-line pt-4 text-sm">
              <div>
                <dt className="font-semibold">{program.timingLabel}</dt>
                <dd className="mt-1 leading-relaxed text-muted">{program.timing}</dd>
              </div>
              <div>
                <dt className="font-semibold">How to prepare</dt>
                <dd className="mt-1 leading-relaxed text-muted">{program.preparation}</dd>
              </div>
            </dl>
            <a
              href={program.officialUrl}
              target="_blank"
              rel="noreferrer"
              aria-label={`Official program website for ${program.title} (opens in a new tab)`}
              className="mt-auto inline-flex min-h-11 items-center self-start text-sm font-semibold text-accent hover:underline"
            >
              Official program website <span aria-hidden="true" className="ml-1">↗</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
