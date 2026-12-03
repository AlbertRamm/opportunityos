// Staggered re-verification plan (read-only). Spreads reviews over days so a batch verified together does not
// expire together, and puts near-deadline listings first. Cadence: src/lib/reverify.ts.
//   npm run launch:reverify-plan -- --input listings.json [--per-day N] [--as-of YYYY-MM-DD] [--csv out.csv]
//   DATABASE_URL=... npm run launch:reverify-plan            (reads verified listings with psql; SELECT only)
// listings.json: [{ id, title, organization, last_verified_at, application_deadline, application_open_date?, rolling_admission? }]
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { todayET } from "../../src/lib/dates";
import { capacityNeeded, planReviews, type ReviewItem } from "../../src/lib/reverify";

const args = process.argv.slice(2);
const flag = (name: string) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
const asOf = flag("--as-of") ?? todayET();
type Raw = { id: string; title: string; organization: string; last_verified_at: string | null; application_deadline: string | null; application_open_date?: string | null; rolling_admission?: boolean | null };
let raw: Raw[];
if (flag("--input")) raw = JSON.parse(readFileSync(flag("--input")!, "utf8"));
else if (process.env.DATABASE_URL) {
  const out = execFileSync("psql", [process.env.DATABASE_URL, "-qAt", "-c",
    `select coalesce(json_agg(t), '[]') from (select id, title, organization, last_verified_at, application_deadline, application_open_date, rolling_admission
       from public.opportunities where verification_status = 'verified' and archived_at is null and not is_sample) t`], { encoding: "utf8" });
  raw = JSON.parse(out);
} else throw new Error("Pass --input listings.json or set DATABASE_URL");

const items: ReviewItem[] = raw.map((r) => ({
  id: r.id, title: r.title, organization: r.organization, lastVerifiedOn: (r.last_verified_at ?? "1970-01-01").slice(0, 10),
  applicationDeadline: r.application_deadline, applicationOpenDate: r.application_open_date ?? null, rollingAdmission: r.rolling_admission === true,
}));
const needed = capacityNeeded(items, asOf);
const perDay = Number(flag("--per-day") ?? needed);
const plan = planReviews(items, asOf, perDay);
const byDay = new Map<string, number>();
for (const p of plan) byDay.set(p.suggestedOn, (byDay.get(p.suggestedOn) ?? 0) + 1);
console.log(`${items.length} verified listings as of ${asOf}. Smallest daily load that meets every due date: ${needed}/day. Planning at ${perDay}/day.`);
console.log(`Overdue now: ${plan.filter((p) => p.dueOn < asOf).length}. Late at this load: ${plan.filter((p) => p.late && p.dueOn >= asOf).length}.`);
console.log(`Last review day: ${plan.at(-1)?.suggestedOn ?? "-"}. Earliest due: ${plan[0]?.dueOn ?? "-"}.`);
console.log([...byDay].map(([d, n]) => `${d}: ${n}`).join("\n"));
const csv = flag("--csv");
if (csv) {
  const q = (s: string) => `"${s.replace(/"/g, '""')}"`;
  writeFileSync(csv, ["suggested_on,due_on,id,title,organization,reason", ...plan.map((p) => [p.suggestedOn, p.dueOn, p.id, q(p.title), q(p.organization), q(p.reason)].join(","))].join("\n") + "\n");
  console.log(`Wrote ${csv}`);
}
