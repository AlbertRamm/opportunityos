import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parseSourceRegistryJson, planSourceSync, type ExistingSourceSummary, type SourceSyncRecord } from "./source-sync";

const base = (over: Partial<SourceSyncRecord> = {}): SourceSyncRecord => ({
  id: "dc-does-hsip",
  name: "High School Internship Program",
  owner: "DC DOES",
  source_url: "https://does.dc.gov/service/high-school-internship-program",
  source_role: "official_program",
  regions: ["DC"],
  opportunity_types: ["internship"],
  notes: "Check Oct-Jan and Feb-May",
  review_interval_days: 90,
  status: "watch",
  ...over,
});

const existing = (over: Partial<ExistingSourceSummary> = {}): ExistingSourceSummary => ({
  ...base(),
  linkedOpportunityCount: 0,
  checkCount: 0,
  ...over,
});

describe("parseSourceRegistryJson", () => {
  it("parses dmv.json format and rebuild-candidates.json format", () => {
    const dmvRes = parseSourceRegistryJson(JSON.stringify({
      sources: [{
        id: "dc-does-hsip",
        name: "HSIP",
        owner: "DOES",
        url: "https://does.dc.gov/hsip",
        region: ["DC"],
        types: ["internship"],
        source_role: "official_program",
        review_cadence: "quarterly",
        notes: "Official page",
      }],
    }));
    expect(dmvRes.ok).toBe(true);
    if (!dmvRes.ok) return;
    expect(dmvRes.items[0].errors).toEqual([]);
    expect(dmvRes.items[0].row).toMatchObject({
      id: "dc-does-hsip",
      source_url: "https://does.dc.gov/hsip",
      regions: ["DC"],
      opportunity_types: ["internship"],
      review_interval_days: 90,
      status: "watch",
    });

    const candRes = parseSourceRegistryJson(JSON.stringify({ qualified: [{ id: "si-qcrew", name: "QCrew", owner: "SI", url: "https://si.edu/qcrew", source_role: "official_program" }] }));
    expect(candRes.ok).toBe(true);
    if (!candRes.ok) return;
    expect(candRes.items[0].errors).toEqual([]);
  });

  it("rejects invalid rows and intra-batch duplicate IDs or canonical URLs", () => {
    const res = parseSourceRegistryJson(JSON.stringify([
      { id: "bad id!", name: "", owner: "Org", url: "ftp://bad.org", source_role: "nope", review_interval_days: 999 },
      { id: "org-one", name: "One", owner: "Org", url: "https://www.org.org/path/", source_role: "official_program" },
      { id: "org-one", name: "Dup ID", owner: "Org", url: "https://org.org/other", source_role: "official_program" },
      { id: "org-two", name: "Dup URL", owner: "Org", url: "https://org.org/path", source_role: "official_program" },
    ]));
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.items[0].errors.length).toBeGreaterThanOrEqual(5);
    expect(res.items[1].errors).toEqual([]);
    expect(res.items[2].errors.some((e) => e.includes("duplicate"))).toBe(true);
    expect(res.items[3].errors.some((e) => e.includes("canonical URL"))).toBe(true);
  });

  it("validates the committed 121-source data/sources/dmv.json cleanly", () => {
    const raw = readFileSync("data/sources/dmv.json", "utf8");
    const res = parseSourceRegistryJson(raw);
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.items).toHaveLength(121);
    expect(res.items.every((item) => item.errors.length === 0 && item.row !== null)).toBe(true);
  });
});

describe("planSourceSync", () => {
  it("detects adds, updates, unchanged rows, and canonical URL collisions across different IDs", () => {
    const incoming = [
      base({ id: "same-unchanged", source_url: "https://a.org/1" }),
      base({ id: "same-updated", source_url: "https://a.org/2", notes: "Updated notes" }),
      base({ id: "brand-new", source_url: "https://a.org/3" }),
      base({ id: "renamed-id", source_url: "https://www.legacy.org/prog/" }),
    ];
    const current = [
      existing({ id: "same-unchanged", source_url: "https://a.org/1" }),
      existing({ id: "same-updated", source_url: "https://a.org/2", notes: "Old notes" }),
      existing({ id: "legacy-id", source_url: "https://legacy.org/prog", linkedOpportunityCount: 2, checkCount: 4 }),
    ];

    const plan = planSourceSync(incoming, current, "pause");
    expect(plan.unchanged.map((r) => r.id)).toEqual(["same-unchanged"]);
    expect(plan.updates).toHaveLength(1);
    expect(plan.updates[0].changedFields).toEqual(["notes"]);
    expect(plan.adds.map((r) => r.id)).toEqual(["brand-new"]);
    expect(plan.collisions).toHaveLength(1);
    expect(plan.collisions[0]).toMatchObject({ existingId: "legacy-id", exactUrlConflict: false });
    expect(plan.retirements).toEqual([]);
  });

  it("handles pause, delete_unlinked, and delete_all retirement modes safely", () => {
    const current = [
      existing({ id: "old-linked", source_url: "https://old.org/linked", linkedOpportunityCount: 1, checkCount: 3 }),
      existing({ id: "old-unlinked", source_url: "https://old.org/unlinked" }),
      existing({ id: "old-paused", source_url: "https://old.org/paused", status: "paused" }),
    ];

    const pausePlan = planSourceSync([], current, "pause");
    expect(pausePlan.retirements.map((r) => [r.existing.id, r.action])).toEqual([
      ["old-linked", "pause"],
      ["old-unlinked", "pause"],
      ["old-paused", "already_paused"],
    ]);

    const unlinkedPlan = planSourceSync([], current, "delete_unlinked");
    expect(unlinkedPlan.retirements.map((r) => [r.existing.id, r.action])).toEqual([
      ["old-linked", "pause"],
      ["old-unlinked", "delete"],
      ["old-paused", "delete"],
    ]);

    const deleteAllPlan = planSourceSync([], current, "delete_all");
    expect(deleteAllPlan.retirements.map((r) => [r.existing.id, r.action])).toEqual([
      ["old-linked", "delete"],
      ["old-unlinked", "delete"],
      ["old-paused", "delete"],
    ]);
  });
});
