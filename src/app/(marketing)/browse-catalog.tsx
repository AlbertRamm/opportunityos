import Link from "next/link";
import { formatDate, todayET } from "@/lib/dates";
import type { PublicCatalogListing } from "@/lib/public-catalog";
import { formatPublicCost } from "@/lib/public-catalog";
import { NON_DISCOVERY_TYPES, OPPORTUNITY_TYPES } from "@/lib/matching/types";
import { TYPE_LABELS } from "@/lib/matching/engine";
import { windowLabel } from "@/lib/opportunities";

type Filters = Record<string, string | string[] | undefined>;

const timing = [
  { value: "summer", label: "Summer" },
  { value: "school_year", label: "School year" },
];
const types = OPPORTUNITY_TYPES.filter((type) => !NON_DISCOVERY_TYPES.includes(type)).map((value) => ({ value, label: TYPE_LABELS[value] }));

function season(listing: PublicCatalogListing) {
  return listing.schedule_period ?? (listing.opportunity_type === "summer_program" ? "summer" : undefined);
}

export function gradeRange({ min_grade, max_grade }: PublicCatalogListing) {
  if (min_grade && max_grade) {
    return min_grade === max_grade ? `Grade ${min_grade}` : `Grades ${min_grade}–${max_grade}`;
  }
  if (min_grade) return `Grade ${min_grade} and up`;
  if (max_grade) return `Through grade ${max_grade}`;
  return "Check grade requirements";
}

function FilterGroup({ name, label, options, selected }: {
  name: string;
  label: string;
  options: { value: string; label: string }[];
  selected: readonly string[];
}) {
  return (
    <fieldset className="flex flex-wrap items-center gap-2">
      <legend className="mb-2 text-sm font-bold">{label}</legend>
      {options.map(({ value, label }) => (
        <label key={value} className="cursor-pointer">
          <input type="checkbox" className="peer sr-only" name={name} value={value} defaultChecked={selected.includes(value)} />
          <span className="inline-flex min-h-10 items-center rounded-md border border-[#641426] px-3 text-sm font-semibold peer-checked:bg-[#641426] peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#641426] hover:underline">
            {label}
          </span>
        </label>
      ))}
    </fieldset>
  );
}

export function BrowseCatalog({ filters, listings: catalog, preview = false }: { filters: Filters; listings: readonly PublicCatalogListing[]; preview?: boolean }) {
  const selectedTiming = [filters.when ?? []].flat().filter((value) => timing.some((item) => item.value === value));
  const selectedTypes = types.filter(({ value }) => [filters.type ?? []].flat().includes(value)).map(({ value }): string => value);
  const queryText = (Array.isArray(filters.q) ? filters.q[0] : filters.q)?.trim() ?? "";
  const terms = queryText.toLowerCase().split(/\s+/).filter(Boolean);
  const today = todayET();
  const listings = catalog.filter((listing) => {
    if (!types.some(({ value }) => value === listing.opportunity_type)) return false;
    if (preview && (!listing.application_deadline || listing.application_deadline < today)) return false; // preview = dated deadlines only
    const searchable = [listing.title, listing.organization, listing.location_name, listing.description].join(" ").toLowerCase();
    if (!terms.every(term => searchable.includes(term))) return false;
    const period = season(listing);
    return (!selectedTiming.length || period === "both" || period === "flexible" || (period && selectedTiming.includes(period))) &&
      (!selectedTypes.length || selectedTypes.includes(listing.opportunity_type));
  }).sort((a, b) => {
    // dated (soonest first), then rolling, then anything else
    const rank = (l: PublicCatalogListing) => l.application_deadline ? (l.application_deadline < today ? 3 : 0) : l.rolling_admission ? 1 : 2;
    return rank(a) - rank(b) ||
      (a.application_deadline ?? "").localeCompare(b.application_deadline ?? "");
  });

  const pageSize = 6;
  const pages = Math.max(1, Math.ceil(listings.length / pageSize));
  const page = Math.min(pages, Math.max(1, Math.floor(Number(filters.page) || 1)));
  function pageUrl(target: number) {
    const query = new URLSearchParams();
    selectedTiming.forEach(value => query.append("when", value));
    selectedTypes.forEach(value => query.append("type", value));
    if (queryText) query.set("q", queryText);
    query.set("page", String(target));
    return "/browse?" + query.toString();
  }

  return (
    <>
      <form action="/browse" method="get" className="my-6 rounded-xl border border-[#641426]/20 bg-[#fbf7f7] p-4 sm:p-5">
        <label htmlFor="catalog-search" className="text-sm font-bold">Search opportunities</label>
        <div className="mt-2 flex gap-2">
          <input id="catalog-search" name="q" type="search" defaultValue={queryText} placeholder="Keyword, organization or location" className="min-w-0 flex-1 rounded-md border border-[#641426]/40 bg-white px-3 py-2" />
          <button className="rounded-md bg-[#641426] px-4 py-2 font-semibold text-white">Search</button>
        </div>
        {(queryText || selectedTypes.length > 0 || selectedTiming.length > 0) && <Link href="/browse" className="mt-3 inline-block text-sm underline">Clear search and filters</Link>}
        <details open={selectedTiming.length + selectedTypes.length > 0} className="mt-4 space-y-4"><summary className="cursor-pointer text-sm font-semibold">Filter by timing or type</summary>
        <FilterGroup name="when" label="When" options={timing} selected={selectedTiming} />
        <FilterGroup name="type" label="Type" options={types} selected={selectedTypes} />
        <div className="flex items-center gap-4">
          <button className="min-h-10 rounded-md bg-[#641426] px-4 text-sm font-semibold text-white hover:underline">Apply filters</button>

        </div>
        </details>
      </form>
      <p className="mb-2 text-sm">{preview ? "Upcoming deadlines" : `${listings.length} ${listings.length === 1 ? "opportunity" : "opportunities"}`}</p>
      {listings.length === 0 ? (
        <p className="border-t border-current pt-4 text-sm">{preview ? "We are refreshing listings against official program pages. Check back as current-cycle opportunities are verified." : "No current, recently verified opportunities match these filters. We refresh this directory from official program pages; check back soon or clear a filter."}</p>
      ) : (
        <ul className="border-t border-[#641426]/40">
          {(preview ? listings.slice(0, 3) : listings.slice((page - 1) * pageSize, page * pageSize)).map((listing) => {
            const metadata = [timing.find(({ value }) => value === season(listing))?.label,
              types.find(({ value }) => value === listing.opportunity_type)?.label, gradeRange(listing), formatPublicCost(listing)];
            const deadline = windowLabel(listing, today, formatDate).text;
            if (listing.allowed_schools?.length) metadata.push("School restrictions may apply");
            return (
              <li key={listing.id} className="border-b border-[#641426]/25 py-5">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span className="font-semibold">{listing.organization}</span>
                  <span className="rounded bg-[#f7eaed] px-2 py-1 font-semibold">{deadline}</span>
                </div>
                <h3 className="text-lg font-bold tracking-tight sm:text-xl">
                  <Link href={`/browse/${listing.id}`} className="hover:underline">{listing.title} <span aria-hidden="true">→</span></Link>
                </h3>
                <p className="mt-1 text-sm">{[...metadata, listing.work_mode === "remote" ? "Online" : listing.location_name, listing.compensation_description, `Checked ${formatDate(listing.last_verified_at.slice(0, 10))}`].filter(Boolean).join(" · ")}</p>
                {!preview && <details className="mt-2"><summary className="cursor-pointer text-sm">Details</summary><p className="mt-2 max-w-3xl text-sm">{listing.description}</p><p className="mt-2 text-sm"><a className="underline" href={listing.source_url}>Official source</a></p></details>}
              </li>
            );
          })}
        </ul>
      )}
      {!preview && <Link href={`/start?next=${encodeURIComponent(pageUrl(page))}`} className="mt-6 inline-block underline">Sign in and keep these filters</Link>}
      {!preview && pages > 1 && <nav aria-label="Catalog pages" className="mt-6 flex items-center gap-5 text-sm">
        {page > 1 && <Link href={pageUrl(page - 1)} className="underline">Previous</Link>}
        <span>Page {page} of {pages}</span>
        {page < pages && <Link href={pageUrl(page + 1)} className="underline">Next</Link>}
      </nav>}
    </>
  );
}
