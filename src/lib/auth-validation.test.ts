import { describe, expect, it } from "vitest";
import { isValidEmail, isValidOtpCode, MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH, normalizeEmail, normalizeOtpCode, validateNewPassword } from "./auth-validation";

describe("auth validation", () => {
  it("normalizes and validates emails", () => {
    expect(normalizeEmail("  Student@Example.EDU ")).toBe("student@example.edu");
    expect(isValidEmail("student@example.edu")).toBe(true);
    expect(isValidEmail("bad-email")).toBe(false);
    expect(isValidEmail("a@b")).toBe(false);
  });

  it("enforces password length and confirmation match", () => {
    expect(validateNewPassword("short")).toMatch(new RegExp(String(MIN_PASSWORD_LENGTH)));
    expect(validateNewPassword("x".repeat(MAX_PASSWORD_LENGTH + 1))).toMatch(new RegExp(String(MAX_PASSWORD_LENGTH)));
    expect(validateNewPassword("goodpass1", "different")).toBe("Passwords do not match.");
    expect(validateNewPassword("goodpass1")).toBeNull();
    expect(validateNewPassword("goodpass1", "goodpass1")).toBeNull();
  });

  it("normalizes and validates 6-to-8-digit OTP codes", () => {
    expect(normalizeOtpCode("123 456")).toBe("123456");
    expect(isValidOtpCode("123 456")).toBe(true);
    expect(isValidOtpCode("12345678")).toBe(true);
    expect(isValidOtpCode("12345")).toBe(false);
    expect(isValidOtpCode("12345a")).toBe(false);
  });
});
