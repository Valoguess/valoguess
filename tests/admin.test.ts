import { describe, expect, it, vi } from "vitest";

vi.mock("@/env", () => ({
  default: {
    ADMIN_EMAILS: "owner@valoguess.fun, Mod@ValoGuess.fun",
  },
}));

import { getAdminEmailAllowlist, isAdminUser } from "@/lib/admin";

describe("admin allowlist gating", () => {
  it("normalizes comma-separated admin emails", () => {
    const allowlist = getAdminEmailAllowlist();
    expect(allowlist.has("owner@valoguess.fun")).toBe(true);
    expect(allowlist.has("mod@valoguess.fun")).toBe(true);
  });

  it("blocks null, missing email, and anonymous users", () => {
    expect(isAdminUser(null)).toBe(false);
    expect(isAdminUser(undefined)).toBe(false);
    expect(isAdminUser({ email: null, isAnonymous: false })).toBe(false);
    expect(isAdminUser({ email: "owner@valoguess.fun", isAnonymous: true })).toBe(false);
  });

  it("allows exact allowlisted non-anonymous emails case-insensitively", () => {
    expect(isAdminUser({ email: "OWNER@VALOGUESS.FUN", isAnonymous: false })).toBe(true);
    expect(isAdminUser({ email: "random@example.com", isAnonymous: false })).toBe(false);
  });
});
