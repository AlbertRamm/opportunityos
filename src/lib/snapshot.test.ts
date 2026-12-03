import { describe, expect, it } from "vitest";
import { checkEvidence, urlKey, type Snapshot } from "./evidence-check";
import { conditionalHeaders, htmlToText, nextSnapshot, snapshotFileName, textHash, type FetchResult } from "./snapshot";

const NOW = new Date("2026-12-02T15:00:00Z");
const prev: Snapshot = {
  url: "https://www.example.gov/program", fetched_at: "2026-10-04T12:00:00Z", status: 200, sha256: "raw-old",
  text: "Applications are due January 15, 2027.", etag: '"abc"', last_modified: "Sat, 03 Oct 2026 10:00:00 GMT",
};
const res = (over: Partial<FetchResult> = {}): FetchResult => ({
  url: prev.url, status: 200, etag: null, lastModified: null, rawSha256: "raw-new", text: prev.text, ...over,
});

describe("htmlToText / textHash", () => {
  it("ignores scripts, nonces and whitespace so per-request tokens do not look like a page change", () => {
    const a = htmlToText('<p>Due  Jan 15</p><script nonce="1">var t="x1"</script><input type="hidden" value="tok1">');
    const b = htmlToText('<p>Due Jan 15</p>\n<script nonce="2">var t="x2"</script><input type="hidden" value="tok2">');
    expect(textHash(a)).toBe(textHash(b));
    expect(textHash(htmlToText("<p>Due Jan 16</p>"))).not.toBe(textHash(a));
  });
});

describe("nextSnapshot", () => {
  it("re-confirms on 304 without touching the stored text", () => {
    const r = nextSnapshot(prev, res({ status: 304, text: null, rawSha256: null }), NOW);
    expect(r.outcome).toBe("not_modified");
    expect(r.snapshot).toMatchObject({ text: prev.text, fetched_at: prev.fetched_at, checked_at: NOW.toISOString() });
  });
  it("re-confirms when only the raw bytes changed", () => {
    const r = nextSnapshot(prev, res({ rawSha256: "different-bytes" }), NOW);
    expect(r.outcome).toBe("unchanged");
    expect(r.snapshot?.checked_at).toBe(NOW.toISOString());
    expect(r.snapshot?.sha256).toBe("raw-old");
  });
  it("stores changed text and marks it for review", () => {
    const r = nextSnapshot(prev, res({ text: "Applications are closed for 2027." }), NOW);
    expect(r.outcome).toBe("changed");
    expect(r.snapshot).toMatchObject({ text: "Applications are closed for 2027.", changed_at: NOW.toISOString(), previous_text_sha256: textHash(prev.text) });
  });
  it("never overwrites a good snapshot with a failed response", () => {
    for (const status of [0, 403, 404, 500]) {
      const r = nextSnapshot(prev, res({ status, text: status ? "Access denied" : null }), NOW);
      expect(r).toEqual({ outcome: "failed_kept_previous", snapshot: null });
    }
  });
  it("records a failure when there is nothing to keep, and the evidence gate rejects it", () => {
    const r = nextSnapshot(null, res({ status: 403, text: "Forbidden" }), NOW);
    expect(r.outcome).toBe("failed");
    const problems = checkEvidence({ dates: { quote: "Applications are due January 15, 2027", url: prev.url } }, new Map([[urlKey(prev.url), r.snapshot!]]), NOW, 7);
    expect(problems.map((p) => p.problem).join()).toMatch(/HTTP status 403/);
  });
});

describe("evidence freshness uses the last confirmation", () => {
  it("accepts an old full read that was re-confirmed today, and rejects it otherwise", () => {
    const ev = { dates: { quote: "Applications are due January 15, 2027", url: prev.url } };
    expect(checkEvidence(ev, new Map([[urlKey(prev.url), prev]]), NOW, 7)[0]?.problem).toMatch(/days old/);
    const confirmed = nextSnapshot(prev, res({ status: 304, text: null }), NOW).snapshot!;
    expect(checkEvidence(ev, new Map([[urlKey(prev.url), confirmed]]), NOW, 7)).toEqual([]);
  });
});

describe("conditionalHeaders / snapshotFileName", () => {
  it("only sends validators from a good snapshot", () => {
    expect(conditionalHeaders(prev)).toEqual({ "If-None-Match": '"abc"', "If-Modified-Since": prev.last_modified });
    expect(conditionalHeaders({ ...prev, status: 403 })).toEqual({});
    expect(conditionalHeaders(null)).toEqual({});
  });
  it("gives one file name per page regardless of www, trailing slash or writer", () => {
    expect(snapshotFileName("https://www.example.gov/program/")).toBe(snapshotFileName("https://example.gov/program"));
    expect(snapshotFileName("https://example.gov/program")).toBe("example_gov_program.json");
  });
});
