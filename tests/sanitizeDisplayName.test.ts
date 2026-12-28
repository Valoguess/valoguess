import { describe, expect, it } from "vitest";
import { sanitizeDisplayName } from "@/lib/sanitizeDisplayName";

describe("sanitizeDisplayName", () => {
  it("keeps normal names and 1-character names", () => {
    expect(sanitizeDisplayName("  TenZ  ")).toBe("TenZ");
    expect(sanitizeDisplayName("J")).toBe("J");
    expect(sanitizeDisplayName("Pro   Player")).toBe("Pro Player");
  });

  it("preserves standard and composite emojis", () => {
    expect(sanitizeDisplayName("🔥")).toBe("🔥");
    expect(sanitizeDisplayName("Jett ❤️")).toBe("Jett ❤️");
    expect(sanitizeDisplayName("👨‍👩‍👧‍👦")).toBe("👨‍👩‍👧‍👦");
  });

  it("strips zalgo combining marks", () => {
    expect(sanitizeDisplayName("T\u0336\u0337\u0338e\u0301\u0302\u0303n\u0310Z")).toBe("TenZ");
  });

  it("strips invisible filler and returns empty for invisible-only strings", () => {
    expect(sanitizeDisplayName("\u200B\u3164\u2800\uFEFF")).toBe("");
    expect(sanitizeDisplayName("\u202Eabc\u200B")).toBe("abc");
    expect(sanitizeDisplayName("\u200D\uFE0F")).toBe("");
  });
});
