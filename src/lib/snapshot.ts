// Pure helpers for official-page snapshots (used by scripts/launch/fetch-source.mts and snapshot-from-text.mts).
// No I/O here so the re-check rules are unit-tested.
import { createHash } from "node:crypto";
import { urlKey, type Snapshot } from "./evidence-check";

const ENT: Record<string, string> = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'", "&apos;": "'", "&nbsp;": " ", "&ndash;": "–", "&mdash;": "—", "&rsquo;": "’", "&lsquo;": "‘", "&ldquo;": "“", "&rdquo;": "”" };

/** Visible text of an HTML page (scripts, styles, comments removed; block ends become newlines). */
export function htmlToText(html: string): string {
  return html
    .replace(/<(script|style|noscript|svg)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<\/(p|div|li|h[1-6]|tr|br|section|article)>|<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
    .replace(/&[a-z]+;|&#39;/gi, (m) => ENT[m.toLowerCase()] ?? " ")
    .replace(/[ \t\f\v]+/g, " ")
    .replace(/\n\s*\n+/g, "\n")
    .trim();
}

export const sha256 = (data: string | Uint8Array) => createHash("sha256").update(data).digest("hex");

/**
 * Hash of the visible text with whitespace collapsed. Raw HTML bytes change on every request for many sites
 * (CSRF tokens, nonces, cache-busters), so only this hash says whether the page a student reads changed.
 */
export const textHash = (text: string) => sha256(text.replace(/\s+/g, " ").trim());

/** One file name per URL for every snapshot writer, so two tools can never store competing copies of one page. */
export function snapshotFileName(url: string): string {
  return urlKey(url).replace(/[^a-z0-9]+/gi, "_").replace(/^_|_$/g, "").slice(0, 110) + ".json";
}

/** When the page's content was last confirmed: a full read, or a re-check that proved the text unchanged. */
export const confirmedAt = (s: Snapshot) => s.checked_at ?? s.fetched_at;

/** Conditional-request headers from the previous good snapshot (sponsor servers can answer 304 with no body). */
export function conditionalHeaders(prev: Snapshot | null): Record<string, string> {
  if (!prev || prev.status < 200 || prev.status >= 300) return {};
  const h: Record<string, string> = {};
  if (prev.etag) h["If-None-Match"] = prev.etag;
  if (prev.last_modified) h["If-Modified-Since"] = prev.last_modified;
  return h;
}

export type RecheckOutcome = "new" | "changed" | "unchanged" | "not_modified" | "failed_kept_previous" | "failed";

export interface FetchResult {
  url: string; // final URL after redirects
  status: number; // 0 = network error
  etag: string | null;
  lastModified: string | null;
  rawSha256: string | null;
  text: string | null; // null on 304 or failure
}

/**
 * Decide what to store after one request. Rules:
 *  - A failed response never replaces a good snapshot (it used to overwrite the evidence with an error page).
 *  - 304, or an identical visible-text hash, re-confirms the previous snapshot: `checked_at` moves, text is untouched.
 *  - A changed text hash stores the new text and records `changed_at` so a reviewer re-reads the listing.
 */
export function nextSnapshot(prev: Snapshot | null, r: FetchResult, now: Date): { outcome: RecheckOutcome; snapshot: Snapshot | null } {
  const iso = now.toISOString();
  const prevGood = !!prev && prev.status >= 200 && prev.status < 300;
  const meta = { etag: r.etag ?? prev?.etag ?? null, last_modified: r.lastModified ?? prev?.last_modified ?? null };
  if (r.status === 304 && prevGood) {
    return { outcome: "not_modified", snapshot: { ...prev!, ...meta, checked_at: iso } };
  }
  const ok = r.status >= 200 && r.status < 300 && r.text !== null;
  if (!ok) {
    if (prevGood) return { outcome: "failed_kept_previous", snapshot: null };
    return {
      outcome: "failed",
      snapshot: { url: r.url, fetched_at: iso, status: r.status, sha256: r.rawSha256 ?? "", text: r.text ?? "", text_sha256: textHash(r.text ?? "") },
    };
  }
  const th = textHash(r.text!);
  const prevTh = prevGood ? prev!.text_sha256 ?? textHash(prev!.text) : null;
  if (prevTh === th) {
    return { outcome: "unchanged", snapshot: { ...prev!, ...meta, url: r.url, text_sha256: th, checked_at: iso } };
  }
  return {
    outcome: prevGood ? "changed" : "new",
    snapshot: {
      url: r.url, fetched_at: iso, status: r.status, sha256: r.rawSha256 ?? sha256(r.text!), text: r.text!, text_sha256: th,
      ...meta, ...(prevGood ? { changed_at: iso, previous_text_sha256: prevTh } : {}),
    },
  };
}
