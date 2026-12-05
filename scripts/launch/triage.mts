// Deterministic first-pass triage of fetched pages (no network, no AI, no student data).
// Prints one line per snapshot: status, proposed deadline / rolling, flags, and the verbatim quote behind it.
//   npm run launch:triage -- [snapshotsDir=data/snapshots] [--as-of YYYY-MM-DD] [--json out.json]
// Use it to decide which pages deserve a person's time; it never publishes or edits a listing.
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { todayET } from "../../src/lib/dates";
import { isActionableLead, triagePage } from "../../src/lib/triage";

const args = process.argv.slice(2);
const flag = (name: string) => { const i = args.indexOf(name); return i >= 0 ? args.splice(i, 2)[1] : undefined; };
const asOf = flag("--as-of") ?? todayET();
const jsonOut = flag("--json");
const dir = args[0] ?? "data/snapshots";

const rows: Record<string, unknown>[] = [];
for (const file of readdirSync(dir).filter((f) => f.endsWith(".json")).sort()) {
  const snap = JSON.parse(readFileSync(join(dir, file), "utf8")) as { url: string; status: number; text?: string };
  if (snap.status < 200 || snap.status >= 300 || !snap.text) {
    rows.push({ url: snap.url, status: "unreadable", http: snap.status });
    continue;
  }
  const r = triagePage(snap.text, asOf);
  rows.push({ url: snap.url, ...r, actionable: isActionableLead(r) });
}
const counts: Record<string, number> = {};
for (const r of rows) counts[String(r.status)] = (counts[String(r.status)] ?? 0) + 1;
for (const r of rows) {
  const when = r.deadline ? `due ${r.deadline}${r.openDate ? ` (opens ${r.openDate})` : ""}` : r.status === "rolling" ? "rolling" : "";
  const flags = (r.flags as string[] | undefined)?.length ? ` [${(r.flags as string[]).join(", ")}]` : "";
  console.log(`${String(r.status).padEnd(15)} ${when.padEnd(32)} ${r.url}${flags}`);
  const quote = (r.deadlineQuote ?? r.statusQuote) as string | null | undefined;
  if (quote) console.log(`${"".padEnd(16)}“${quote.slice(0, 160)}”`);
  if (typeof r.intakeWarningQuote === "string") console.log(`${"".padEnd(16)}Verify the application route: “${r.intakeWarningQuote.slice(0, 160)}”`);
}
console.log(`\n${rows.length} pages as of ${asOf}: ${Object.entries(counts).map(([k, v]) => `${k} ${v}`).join(", ")}`);
if (jsonOut) writeFileSync(jsonOut, JSON.stringify(rows, null, 1));
