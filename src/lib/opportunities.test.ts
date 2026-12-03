import { describe, expect, it } from "vitest";
import { openWindowFilter } from "./opportunities";

describe("openWindowFilter", () => {
  it("keeps listings whose deadline and program end are unset or not yet past", () => {
    expect(openWindowFilter("2026-12-02")).toBe(
      "and(or(application_deadline.is.null,application_deadline.gte.2026-12-02),or(program_end_date.is.null,program_end_date.gte.2026-12-02))",
    );
  });
  it("refuses anything that is not a calendar date (it is interpolated into the query)", () => {
    expect(() => openWindowFilter("2026-12-02),id.neq.x")).toThrow();
  });
});
