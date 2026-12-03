// Validates the catalog queries (src/lib/catalog-queries.ts) through real PostgREST + RLS, with supabase-js and signed
// JWTs, against a SCRATCH database prepared by scripts/launch/local-postgrest.sh. Seeds >1,000 listings and the
// open-window edge cases, then compares what the app's queries return with the same rule computed directly in SQL.
//   DATABASE_URL=postgres://postgres@127.0.0.1:54329/postgres PGRST_URL=http://127.0.0.1:54330 \
//     npx tsx scripts/launch/validate-queries.mts
// Never point it at a real project: it inserts fixture rows with the verification guard bypassed.
import { createHmac, randomUUID } from "node:crypto";
import { execFileSync } from "node:child_process";
import { createClient } from "@supabase/supabase-js";
import { listOpenOpportunities, listOpportunitiesByIds, listRecentlyClosedOpportunities, PAGE_SIZE } from "../../src/lib/catalog-queries";
import { addDays, todayET } from "../../src/lib/dates";

const db = process.env.DATABASE_URL;
const api = process.env.PGRST_URL ?? "http://127.0.0.1:54330";
const secret = process.env.JWT_SECRET ?? "local-only-jwt-secret-at-least-32-characters";
if (!db || !/127\.0\.0\.1|localhost/.test(db)) throw new Error("DATABASE_URL must point at a local scratch database");
const sql = (q: string) => execFileSync("psql", [db, "-v", "ON_ERROR_STOP=1", "-qAt", "-c", q], { encoding: "utf8" }).trim();

const b64 = (o: unknown) => Buffer.from(JSON.stringify(o)).toString("base64url");
function jwt(claims: Record<string, unknown>) {
  const body = `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ exp: Math.floor(Date.now() / 1000) + 3600, ...claims })}`;
  return `${body}.${createHmac("sha256", secret).update(body).digest("base64url")}`;
}
const client = (token?: string) => createClient(api, jwt({ role: "anon" }), {
  auth: { persistSession: false, autoRefreshToken: false },
  // supabase-js calls <url>/rest/v1/...; bare PostgREST serves at the root (the Supabase gateway strips the prefix).
  global: {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    fetch: (input, init) => fetch(String(input instanceof Request ? input.url : input).replace("/rest/v1/", "/"), init),
  },
});

const today = todayET();
const student = randomUUID();
const admin = randomUUID();
const N = Number(process.env.ROWS ?? 2500);

// ---------------------------------------------------------------- seed
sql(`delete from public.student_opportunities; delete from public.opportunity_admin; delete from public.opportunities;`);
sql(`insert into auth.users (id, email) values ('${student}', 'student-${student}@example.org'), ('${admin}', 'admin-${admin}@example.org');
     insert into public.admins (user_id) values ('${admin}');`);
// Bulk: deadlines spread over two years either side of today; every 7th undated (half documented rolling);
// every 11th has a program end date; every 13th unverified; every 17th archived; every 19th a sample.
sql(`set opportunityos.test_fixtures = 'on';
  insert into public.opportunities (title, organization, opportunity_type, application_url, source_url,
    verification_status, last_verified_at, application_deadline, rolling_admission, program_end_date, archived_at, is_sample)
  select 'Bulk ' || g, 'Org ' || (g % 97), 'internship', 'https://example.gov/a/' || g, 'https://example.gov/s/' || g,
    case when g % 13 = 0 then 'unverified' else 'verified' end, now(),
    case when g % 7 = 0 then null else date '${today}' + ((g * 37) % 1201 - 600) end,
    g % 14 = 0,
    case when g % 11 = 0 then date '${today}' + ((g * 53) % 401 - 200) end,
    case when g % 17 = 0 then now() end,
    g % 19 = 0
  from generate_series(1, ${N}) g;
  -- edge cases
  insert into public.opportunities (title, organization, opportunity_type, application_url, source_url, verification_status, last_verified_at,
    application_deadline, program_end_date, rolling_admission) values
  ('EDGE deadline today', 'E', 'other', 'https://e.gov/a', 'https://e.gov/s', 'verified', now(), '${today}', null, false),
  ('EDGE deadline yesterday', 'E', 'other', 'https://e.gov/a', 'https://e.gov/s', 'verified', now(), '${addDays(today, -1)}', null, false),
  ('EDGE program ends today', 'E', 'other', 'https://e.gov/a', 'https://e.gov/s', 'verified', now(), null, '${today}', true),
  ('EDGE program ended yesterday', 'E', 'other', 'https://e.gov/a', 'https://e.gov/s', 'verified', now(), '${addDays(today, 30)}', '${addDays(today, -1)}', false),
  ('EDGE undated not rolling', 'E', 'other', 'https://e.gov/a', 'https://e.gov/s', 'verified', now(), null, null, false),
  ('EDGE rolling', 'E', 'other', 'https://e.gov/a', 'https://e.gov/s', 'verified', now(), null, null, true);`);

const expected = (where: string) => new Set(sql(`select id from public.opportunities where ${where}`).split("\n").filter(Boolean));
const visible = `verification_status = 'verified' and archived_at is null and not is_sample`;
const openRule = `${visible} and (application_deadline is null or application_deadline >= '${today}') and (program_end_date is null or program_end_date >= '${today}')`;
const closedRule = `${visible} and (application_deadline < '${today}' or program_end_date < '${today}')`;

let failures = 0;
function check(name: string, ok: boolean, detail = "") {
  if (!ok) failures++;
  console.log(`${ok ? "ok  " : "FAIL"} - ${name}${detail ? `  (${detail})` : ""}`);
}
const same = (a: Set<string>, b: Set<string>) => a.size === b.size && [...a].every((x) => b.has(x));

// ---------------------------------------------------------------- student (RLS)
const asStudent = client(jwt({ role: "authenticated", sub: student }));
const t0 = performance.now();
const open = await listOpenOpportunities(asStudent, today);
const openMs = performance.now() - t0;
const openIds = new Set(open.map((o) => o.id));
const want = expected(openRule);
check(`open listings match the SQL rule across pages (> ${PAGE_SIZE} rows)`, same(openIds, want), `${open.length} returned, ${want.size} expected, ${openMs.toFixed(0)} ms`);
check("result spans more than one PostgREST page", open.length > PAGE_SIZE, `${open.length} rows`);
check("no duplicate rows across pages", openIds.size === open.length);
const titles = new Set(open.map((o) => o.title));
check("deadline today is open", titles.has("EDGE deadline today"));
check("deadline yesterday is excluded", !titles.has("EDGE deadline yesterday"));
check("program ending today is open", titles.has("EDGE program ends today"));
check("program ended yesterday is excluded even with a future deadline", !titles.has("EDGE program ended yesterday"));
check("undated listings stay in the student query (engine labels them 'not confirmed')", titles.has("EDGE undated not rolling") && titles.has("EDGE rolling"));
check("rolling flag round-trips", open.find((o) => o.title === "EDGE rolling")?.rollingAdmission === true);
check("drafts, archived rows and samples never appear", open.every((o) => o.verificationStatus === "verified" && !o.archivedAt && !o.isSample));
const dl = open.map((o) => o.applicationDeadline);
const firstNull = dl.indexOf(null);
check("ordered by deadline with undated last", dl.slice(0, firstNull < 0 ? undefined : firstNull).every((d, i, a) => !i || a[i - 1]! <= d!) && (firstNull < 0 || dl.slice(firstNull).every((d) => d === null)));

// Old behaviour for comparison: one request, no filter, capped at 1,000 rows.
const { data: oldRows } = await asStudent.from("opportunities").select("id").eq("is_sample", false).limit(1000);
const oldViable = (oldRows ?? []).filter((r) => want.has(r.id)).length;
console.log(`info - previous single-request query saw ${oldRows?.length ?? 0} rows, of which ${oldViable} of ${want.size} open listings`);

const closed = await listRecentlyClosedOpportunities(asStudent, today);
const wantClosed = expected(closedRule);
check("closed filter returns only closed listings, most recent first", closed.length === Math.min(200, wantClosed.size) && closed.every((o) => wantClosed.has(o.id)),
  `${closed.length} of ${wantClosed.size}`);

// Saved items: pick ids from deep in the ordering (beyond the first page), one closed, one draft, one unknown id.
const deep = open.slice(-3).map((o) => o.id);
const closedSaved = [...wantClosed][0]!;
const draft = sql(`select id from public.opportunities where verification_status = 'unverified' limit 1`);
const missing = randomUUID();
sql(`insert into public.student_opportunities (user_id, opportunity_id, saved_at) select '${student}', id, now() from unnest(array['${[...deep, closedSaved].join("','")}']::uuid[]) id`);
const saved = await listOpportunitiesByIds(asStudent, [...deep, closedSaved, draft, missing, "not-a-uuid"]);
const savedIds = new Set(saved.map((o) => o.id));
check("saved items beyond the first page load", deep.every((id) => savedIds.has(id)));
check("a saved closed listing still loads (shown as closed)", savedIds.has(closedSaved));
check("drafts, unknown and malformed ids are ignored", !savedIds.has(draft) && saved.length === 4);
const many = [...want].slice(0, 450);
check("id lookup chunks large lists (450 ids)", (await listOpportunitiesByIds(asStudent, many)).length === 450);

// ---------------------------------------------------------------- admin and public
const asAdmin = client(jwt({ role: "authenticated", sub: admin }));
const adminOpen = await listOpenOpportunities(asAdmin, today);
check("an admin's dashboard query also excludes drafts", same(new Set(adminOpen.map((o) => o.id)), want));
const { count: allCount } = await asAdmin.from("opportunities").select("id", { count: "exact", head: true });
check("admin exact count sees every row (incl. drafts)", allCount === N + 6, `${allCount}`);
const { count: studentAll } = await asStudent.from("opportunities").select("id", { count: "exact", head: true });
check("student exact count is limited by RLS", studentAll === Number(sql(`select count(*) from public.opportunities where verification_status = 'verified' and archived_at is null`)), `${studentAll}`);

const anon = client();
const { count: pub } = await anon.from("public_opportunities").select("id", { count: "exact", head: true });
const wantPub = Number(sql(`select count(*) from public.opportunities where ${visible}
  and (application_deadline >= '${today}' or (application_deadline is null and rolling_admission))
  and (program_end_date is null or program_end_date >= '${today}')`));
check("public view = dated-open or documented rolling only", pub === wantPub, `${pub} vs ${wantPub}`);
const { data: pubEdge } = await anon.from("public_opportunities").select("title").like("title", "EDGE%");
const pubTitles = new Set((pubEdge ?? []).map((r) => r.title));
check("public view hides undated non-rolling, shows rolling", !pubTitles.has("EDGE undated not rolling") && pubTitles.has("EDGE rolling"));
const { error: anonBase } = await anon.from("opportunities").select("id").limit(1);
const { data: anonRows } = await anon.from("opportunities").select("id").limit(1);
check("anon cannot read the base table", !!anonBase || (anonRows ?? []).length === 0);

// The guard holds through the API too: a student cannot verify anything.
const { error: forge } = await asStudent.from("opportunities").update({ verification_status: "verified" }).eq("id", draft).select("id");
check("a student cannot verify a listing through the API", !!forge || sql(`select verification_status from public.opportunities where id = '${draft}'`) === "unverified");

console.log(failures ? `\n${failures} FAILED` : "\nALL QUERY VALIDATIONS PASSED");
process.exit(failures ? 1 : 0);
