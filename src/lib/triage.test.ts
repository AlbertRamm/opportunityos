import { describe, expect, it } from "vitest";
import { isActionableLead, triagePage } from "./triage";
import { quoteInText } from "./evidence-check";

const AS_OF = "2026-12-02";
const t = (text: string) => triagePage(text, AS_OF);

describe("triagePage", () => {
  it("reads common deadline phrasings and quotes them verbatim", () => {
    for (const text of [
      "Applications are open through January 15, 2027.",
      "All materials must be turned in by January 15, 2027.",
      "The application window runs Dec. 1 – Jan. 15, 2027.",
      "Application Deadline\nJanuary 15, 2027",
      "Submit applications no later than 1/15/2027.",
      "Timeline\nNOV 4, 2026\nApplications open\nJAN 15, 2027\nApplications close",
    ]) {
      const r = t(text);
      expect(r.deadline, text).toBe("2027-01-15");
      expect(quoteInText(r.deadlineQuote!, text)).toBe(true);
    }
  });
  it("treats 'opens on' as the start of the window, not the deadline", () => {
    const r = t("The application period opens on December 15, 2026 and will be open until February 1, 2027.");
    expect(r).toMatchObject({ status: "upcoming", deadline: "2027-02-01", openDate: "2026-12-15" });
  });
  it("ignores payment, deposit and class dates", () => {
    expect(t("Put $200 down; final payment due June 1, 2027.").deadline).toBeNull();
    expect(t("January 22, 2027: Classes end").deadline).toBeNull();
  });
  it("ignores recommendation-letter and notification dates", () => {
    expect(t("Applications are due February 9, 2027. Letters of recommendation are due February 12, 2027.").deadline).toBe("2027-02-09");
  });
  it("detects documented rolling admission", () => {
    expect(t("Volunteer applications are accepted on a rolling basis.").status).toBe("rolling");
  });
  it("keeps the window fact but sends a reported online intake outage to review", () => {
    const rolling = "Volunteer applications are accepted on a rolling basis.";
    const outage = "Volunteer Application Page Under Maintenance";
    const r = t(`${rolling}\n${outage}\nContact the coordinator to apply.`);
    expect(r).toMatchObject({ status: "rolling", rollingQuote: rolling, intakeWarningQuote: outage });
    expect(r.flags).toContain("intake_needs_review");
    expect(isActionableLead(r)).toBe(false);
    expect(isActionableLead(t(`${rolling}\nThe library is under maintenance.`))).toBe(true);
  });
  it("detects closed and not-yet-posted pages", () => {
    expect(t("The 2026-2027 program application closed on August 1, 2026.").status).toBe("closed");
    expect(t("Details for the 2027 program are coming soon.").status).toBe("not_posted");
  });
  it("ignores a stale closed notice from an earlier year when a current deadline exists", () => {
    const r = t("Summer 2024 applications are now closed.\nThe application deadline for Summer 2027 is March 1, 2027.");
    expect(r.status).toBe("open");
    expect(r.flags).toContain("stale_closed_notice");
  });
  it("rejects college-only programs", () => {
    const r = t("Be a full-time college student entering your second year of undergraduate study.\nHave achieved your high school diploma.\nThe deadline is February 15, 2027.");
    expect(r.status).toBe("not_high_school");
    expect(isActionableLead(r)).toBe(false);
  });
  it("flags flattened tables with two values for one rule", () => {
    const r = t("Age Must be 18 or older by the start date At least 16 years old at the time of appointment\nApplication deadline: March 1, 2027");
    expect(r.status).toBe("ambiguous");
    expect(r.flags).toContain("conflicting_requirements");
  });
  it("reads grade ranges", () => {
    expect(t("Open to students in grades 9-12.")).toMatchObject({ minGrade: 9, maxGrade: 12 });
    expect(t("Open to high school juniors and seniors.")).toMatchObject({ minGrade: 11, maxGrade: 12 });
  });
  it("never invents a deadline", () => {
    expect(t("A great program for curious students.")).toMatchObject({ status: "unknown", deadline: null });
  });
});
