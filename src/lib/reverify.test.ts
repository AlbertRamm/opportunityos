import { describe, expect, it } from "vitest";
import { capacityNeeded, planReviews, reviewDue, type ReviewItem } from "./reverify";

const TODAY = "2026-12-02";
const item = (over: Partial<ReviewItem>): ReviewItem => ({
  id: "a", title: "T", organization: "O", lastVerifiedOn: "2026-11-25", applicationDeadline: null, applicationOpenDate: null, rollingAdmission: false, ...over,
});

describe("reviewDue", () => {
  it("checks weekly when the deadline is within 30 days", () => {
    expect(reviewDue(item({ applicationDeadline: "2026-12-20" }), TODAY)).toMatchObject({ dueOn: "2026-12-02" });
  });
  it("checks every 14 days while an application is open", () => {
    expect(reviewDue(item({ applicationDeadline: "2027-03-01" }), TODAY).dueOn).toBe("2026-12-09");
  });
  it("re-checks an announced window on its opening day", () => {
    expect(reviewDue(item({ applicationDeadline: "2027-04-30", applicationOpenDate: "2026-12-14" }), TODAY).dueOn).toBe("2026-12-14");
  });
  it("never exceeds the 30-day freshness limit (rolling and undated listings)", () => {
    expect(reviewDue(item({ rollingAdmission: true }), TODAY).dueOn).toBe("2026-12-25");
    expect(reviewDue(item({}), TODAY).dueOn).toBe("2026-12-25");
  });
});

describe("planReviews", () => {
  const many = Array.from({ length: 133 }, (_, i) => item({ id: String(i).padStart(3, "0"), rollingAdmission: true }));
  it("spreads a same-day batch at a fixed daily capacity and flags what cannot fit", () => {
    const plan = planReviews(many, TODAY, 6);
    expect(plan.filter((p) => p.suggestedOn === TODAY)).toHaveLength(6);
    expect(plan.at(-1)!.suggestedOn).toBe("2026-12-24");
    expect(plan.some((p) => p.late)).toBe(false);
    expect(planReviews(many, TODAY, 5).some((p) => p.late)).toBe(true);
  });
  it("finds the smallest daily capacity that meets every due date", () => {
    expect(capacityNeeded(many, TODAY)).toBe(6);
  });
  it("puts urgent (near-deadline) reviews first", () => {
    const plan = planReviews([item({ id: "rolling", rollingAdmission: true }), item({ id: "soon", applicationDeadline: "2026-12-10" })], TODAY, 1);
    expect(plan.map((p) => p.id)).toEqual(["soon", "rolling"]);
  });
});
