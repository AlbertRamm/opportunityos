// Fetches official pages/PDFs and stores dated, hashed text snapshots for evidence checking and re-checks.
//   npx tsx scripts/launch/fetch-source.mts <url> [more urls…] [--out data/snapshots] [--list urls.txt]
// Not a crawler: only the URLs you name, a polite UA, one request at a time with a pause per host, no JS execution
// (use a browser + snapshot-from-text.mts for JS-only pages).
//
// Re-checks are cheap and safe:
//  - sends If-None-Match / If-Modified-Since from the previous snapshot; a 304 downloads no body;
//  - compares the hash of the VISIBLE TEXT (raw HTML hashes change on every request for many sites);
//  - unchanged text only moves `checked_at`; changed text is stored with `changed_at` so a reviewer re-reads it;
//  - a failed request (403/404/5xx/network) never overwrites a good snapshot.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { urlKey, type Snapshot } from "../../src/lib/evidence-check";
import { conditionalHeaders, htmlToText, nextSnapshot, sha256, snapshotFileName, type FetchResult, type RecheckOutcome } from "../../src/lib/snapshot";

const args = process.argv.slice(2);
const flag = (name: string) => {
  const i = args.indexOf(name);
  if (i < 0) return null;
  const v = args[i + 1];
  args.splice(i, 2);
  return v;
};
const outDir = flag("--out") ?? "data/snapshots";
const listFile = flag("--list");
// Back-compat: `fetch-source.mts <url> <outDir>` (second positional that is not a URL).
let legacyOut: string | null = null;
if (args.length === 2 && !/^https?:/.test(args[1])) legacyOut = args.pop()!;
const dir = legacyOut ?? outDir;
const urls = [...args, ...(listFile ? readFileSync(listFile, "utf8").split(/\s+/).filter((u) => u && !u.startsWith("#")) : [])];
if (!urls.length || urls.some((u) => !/^(https:\/\/|http:\/\/localhost)/.test(u))) {
  console.error("usage: tsx scripts/launch/fetch-source.mts <https url> [more urls] [--out dir] [--list urls.txt]");
  process.exit(2);
}

mkdirSync(dir, { recursive: true });
const existing = new Map<string, { file: string; snap: Snapshot }>();
for (const f of readdirSync(dir).filter((x) => x.endsWith(".json"))) {
  try {
    const snap = JSON.parse(readFileSync(join(dir, f), "utf8")) as Snapshot;
    existing.set(urlKey(snap.url), { file: f, snap });
  } catch { /* not a snapshot */ }
}

const UA = "OpportunityOS-research/0.2 (manual verification of official program pages)";
const lastHit = new Map<string, number>();
const politePause = async (url: string) => {
  const host = new URL(url).host;
  const wait = (lastHit.get(host) ?? 0) + 1500 - Date.now();
  if (wait > 0) await new Promise((r) => setTimeout(r, wait));
  lastHit.set(host, Date.now());
};

async function fetchOnce(url: string, prev: Snapshot | null): Promise<FetchResult & { bytes: number }> {
  await politePause(url);
  try {
    const res = await fetch(url, {
      redirect: "follow",
      headers: { "User-Agent": UA, Accept: "text/html,application/pdf;q=0.9,*/*;q=0.5", ...conditionalHeaders(prev) },
      signal: AbortSignal.timeout(30_000),
    });
    const base = { url: res.url || url, status: res.status, etag: res.headers.get("etag"), lastModified: res.headers.get("last-modified") };
    if (res.status === 304) return { ...base, rawSha256: null, text: null, bytes: 0 };
    const bytes = Buffer.from(await res.arrayBuffer());
    const type = res.headers.get("content-type") ?? "";
    let text: string;
    if (type.includes("pdf") || url.toLowerCase().endsWith(".pdf")) {
      const tmp = join(mkdtempSync(join(tmpdir(), "oos-")), "doc.pdf");
      writeFileSync(tmp, bytes);
      try {
        text = execFileSync("pdftotext", ["-layout", tmp, "-"], { encoding: "utf8", maxBuffer: 50_000_000 });
      } catch {
        console.error(`✗ ${url}: PDF needs \`pdftotext\` (poppler) or scripts/launch/pdf-to-text.jxa + snapshot-from-text.mts`);
        return { ...base, status: 0, rawSha256: null, text: null, bytes: bytes.length };
      }
    } else {
      text = htmlToText(bytes.toString("utf8"));
    }
    return { ...base, rawSha256: sha256(bytes), text, bytes: bytes.length };
  } catch (e) {
    console.error(`✗ ${url}: ${(e as Error).message}`);
    return { url, status: 0, etag: null, lastModified: null, rawSha256: null, text: null, bytes: 0 };
  }
}

const tally = new Map<RecheckOutcome, number>();
let downloaded = 0;
for (const url of urls) {
  const prevEntry = existing.get(urlKey(url)) ?? null;
  const r = await fetchOnce(url, prevEntry?.snap ?? null);
  downloaded += r.bytes;
  const { outcome, snapshot } = nextSnapshot(prevEntry?.snap ?? null, r, new Date());
  tally.set(outcome, (tally.get(outcome) ?? 0) + 1);
  if (snapshot) {
    const file = prevEntry?.file ?? snapshotFileName(snapshot.url);
    writeFileSync(join(dir, file), JSON.stringify(snapshot, null, 2));
    existing.set(urlKey(snapshot.url), { file, snap: snapshot });
  }
  const icon = { new: "✓", changed: "⚠", unchanged: "=", not_modified: "=", failed_kept_previous: "✗", failed: "✗" }[outcome];
  const note = {
    new: `stored ${r.text?.length ?? 0} chars`,
    changed: "TEXT CHANGED since the last snapshot: re-read every listing that cites this page",
    unchanged: `text unchanged (re-confirmed)${r.rawSha256 && prevEntry && r.rawSha256 !== prevEntry.snap.sha256 ? "; raw bytes differed" : ""}`,
    not_modified: "304 Not Modified (re-confirmed, no download)",
    failed_kept_previous: `HTTP ${r.status || "error"}; kept the previous good snapshot (not re-confirmed)`,
    failed: `HTTP ${r.status || "error"}; stored a status-only snapshot (no text, cannot back evidence)`,
  }[outcome];
  console.log(`${icon} ${outcome.padEnd(20)} ${url} — ${note}`);
  if ((outcome === "new" || outcome === "changed") && (r.text?.length ?? 0) < 300) {
    console.log("  ⚠ very little text — the page may be JavaScript-rendered; use a browser + snapshot-from-text.mts.");
  }
}
const summary = [...tally].map(([k, v]) => `${k} ${v}`).join(", ");
console.log(`\n${urls.length} URL(s): ${summary}; ${(downloaded / 1024).toFixed(0)} KB downloaded → ${dir}`);
const failed = (tally.get("failed") ?? 0) + (tally.get("failed_kept_previous") ?? 0);
// Single URL keeps the old contract (exit 1 when it could not be fetched); lists report failures in the summary.
process.exit(failed && urls.length === 1 ? 1 : 0);
