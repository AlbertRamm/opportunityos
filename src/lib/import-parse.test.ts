import { describe, expect, it } from "vitest";
import { normalizeUrlKey, parseBatch } from "./import-parse";

const VALID = new Set(["electrical_engineering", "computer_science"]);
const goodEvidence = () => ({
  current_cycle: { quote: "Applications for the 2027 cycle are open", url: "https://www.testorg.org/program" },
  age: { quote: "Applicants must be at least 16 years old", url: "https://www.testorg.org/program" },
  grade: { quote: "Applicants must be in grades 10 through 12", url: "https://www.testorg.org/program" },
  residency: { quote: "Applicants must reside in DC, Maryland, or Virginia", url: "https://www.testorg.org/program" },
  eligibility: { quote: "A letter of recommendation is required", url: "https://www.testorg.org/program" },
  pay: { quote: "This is a paid internship", url: "https://www.testorg.org/program" },
  application_deadline: { quote: "Applications are due February 15, 2027", url: "https://www.testorg.org/program" },
});
const good = () => ({
  title: "Test Program", organization: "Test Org", opportunity_type: "internship",
  application_url: "https://www.testorg.org/apply", source_url: "https://www.testorg.org/program",
  interests: ["computer_science"], min_age: 16, min_grade: 10, max_grade: 12,
  allowed_states: ["DC", "MD", "VA"], application_deadline: "2027-02-15",
  unstructured_requirements: ["Letter of recommendation"], is_paid: true,
  evidence: goodEvidence(),
});
const parse = (arr: unknown[]) => {
  const r = parseBatch(JSON.stringify(arr), VALID);
  if (!r.ok) throw new Error(r.error);
  return r.records;
};

describe("importer", () => {
  it("accepts a fully sourced record and maps arrays to DB values", () => {
    const [r] = parse([good()]);
    expect(r.errors).toEqual({});
    expect(r.row).toMatchObject({
      title: "Test Program", opportunity_type: "internship", min_age: 16, allowed_states: ["DC", "MD", "VA"],
      unstructured_requirements: ["Letter of recommendation"], is_paid: true, application_deadline: "2027-02-15",
    });
    expect(r.evidence.application_deadline.quote).toContain("February 15, 2027");
  });
  it("rejects placeholder / example hosts as sources", () => {
    const [r] = parse([{ ...good(), source_url: "https://example.org/x" }]);
    expect(r.errors.source_url).toMatch(/Placeholder/);
  });
  it("flags verification decisions without making valid drafts unimportable", () => {
    const record = good();
    const [needsCost, needsBoth, ready] = parse([
      record,
      { ...record, allowed_states: [] },
      { ...record, cost_status: "free", evidence: { ...record.evidence, cost: { quote: "There is no fee to participate.", url: record.source_url } } },
    ]);
    expect(needsCost.errors).toEqual({});
    expect(Object.keys(needsCost.verificationWarnings)).toEqual(["cost_status"]);
    expect(needsBoth.errors).toEqual({});
    expect(Object.keys(needsBoth.verificationWarnings)).toEqual(["residency_scope", "cost_status"]);
    expect(ready.errors).toEqual({});
    expect(ready.verificationWarnings).toEqual({});
  });
  it("requires deadline evidence (never trusts an unsourced date)", () => {
    const rec = good() as Record<string, unknown>;
    delete rec.evidence;
    const [r] = parse([rec]);
    expect(r.errors["evidence.application_deadline"]).toBeTruthy();
  });
  it("allows rolling programs only with explicit rolling evidence", () => {
    const rec = { ...good(), application_deadline: undefined, rolling_admission: true, evidence: { ...goodEvidence(), rolling: { quote: "Applications accepted on a rolling basis", url: "https://www.testorg.org/program" } } };
    expect(parse([rec])[0].errors).toEqual({});
    expect(parse([rec])[0].row.rolling_admission).toBe(true);
    expect(parse([{ ...rec, evidence: {} }])[0].errors.application_deadline).toBeTruthy();
    // a quote alone is not enough: the listing must be flagged rolling so students see "Rolling admission"
    expect(parse([{ ...rec, rolling_admission: undefined }])[0].errors.application_deadline).toBeTruthy();
    // and a rolling flag cannot be combined with a deadline
    expect(parse([{ ...rec, application_deadline: "2027-01-01" }])[0].errors.rolling_admission).toBeTruthy();
  });
  it("reuses form validation: bad ranges, unknown interests, bad URLs, bad dates", () => {
    const [r] = parse([{ ...good(), min_age: 20, max_age: 15, interests: ["nonsense"], application_url: "javascript:alert(1)", application_deadline: "2027-02-30" }]);
    expect(r.errors.max_age).toBeTruthy();
    expect(r.errors.interests).toBeTruthy();
    expect(r.errors.application_url).toBeTruthy();
    expect(r.errors.application_deadline).toBeTruthy();
  });
  it("never invents values: omitted eligibility stays null/empty", () => {
    const [r] = parse([{ title: "X", organization: "Y", opportunity_type: "research", source_url: "https://a.org/p", application_url: "https://a.org/a", application_deadline: "2027-01-01", evidence: { current_cycle: { quote: "Applications for 2027 are open", url: "https://a.org/p" }, application_deadline: { quote: "Apply by January 1, 2027", url: "https://a.org/p" } } }]);
    expect(r.row).toMatchObject({ min_age: null, max_age: null, min_grade: null, citizenship_requirement: null, min_gpa: null, is_paid: null, allowed_states: [] });
  });
  it("rejects malformed batches", () => {
    expect(parseBatch("nope", VALID)).toMatchObject({ ok: false });
    expect(parseBatch("{}", VALID)).toMatchObject({ ok: false });
    expect(parseBatch("[]", VALID)).toMatchObject({ ok: false });
    expect(parseBatch(JSON.stringify(Array.from({ length: 101 }, good)), VALID)).toMatchObject({ ok: false });
  });
  it("normalizes URLs for duplicate detection", () => {
    expect(normalizeUrlKey("https://WWW.Org.org/a/")).toBe(normalizeUrlKey("https://org.org/a"));
    expect(normalizeUrlKey("https://org.org/a?cycle=1")).not.toBe(normalizeUrlKey("https://org.org/a?cycle=2"));
  });
});
