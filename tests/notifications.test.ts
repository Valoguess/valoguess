import { describe, expect, it } from "vitest";
import { NOTIFICATION_TYPES, sanitizeActionUrl } from "@/lib/notifications";

describe("notifications helpers", () => {
  it("defines unified future-proof notification types", () => {
    expect(NOTIFICATION_TYPES).toEqual([
      "MESSAGE",
      "LEADERBOARD",
      "ANNOUNCEMENT",
      "SYSTEM",
    ]);
  });

  it("allows only safe relative action URLs", () => {
    expect(sanitizeActionUrl("/leaderboard")).toBe("/leaderboard");
    expect(sanitizeActionUrl("  /lobby?mode=third-wheel  ")).toBe(
      "/lobby?mode=third-wheel",
    );
    expect(sanitizeActionUrl("//evil.example/path")).toBeNull();
    expect(sanitizeActionUrl("https://evil.example")).toBeNull();
    expect(sanitizeActionUrl("javascript:alert(1)")).toBeNull();
    expect(sanitizeActionUrl("   ")).toBeNull();
    expect(sanitizeActionUrl(null)).toBeNull();
  });
});
