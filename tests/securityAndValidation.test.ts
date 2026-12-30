import { describe, expect, it } from "vitest";
import { getSafeRedirectPath } from "@/lib/safeRedirect";
import { updateProfileSchema } from "@/schemas/updateProfile";
import { PLAYER_BANNERS } from "@/consts/banners";

describe("getSafeRedirectPath", () => {
  it("allows safe relative paths", () => {
    expect(getSafeRedirectPath("/lobby", "/welcome")).toBe("/lobby");
    expect(getSafeRedirectPath("/r/abc123?tab=1", "/lobby")).toBe(
      "/r/abc123?tab=1",
    );
  });

  it("rejects open redirects, protocol-relative URLs, backslashes, and control chars", () => {
    expect(getSafeRedirectPath("https://evil.com", "/lobby")).toBe("/lobby");
    expect(getSafeRedirectPath("//evil.com", "/lobby")).toBe("/lobby");
    expect(getSafeRedirectPath("/\\evil.com", "/lobby")).toBe("/lobby");
    expect(getSafeRedirectPath("/lobby\r\nSet-Cookie: a=1", "/lobby")).toBe(
      "/lobby",
    );
    expect(getSafeRedirectPath("", "/welcome")).toBe("/welcome");
    expect(getSafeRedirectPath(null, "/lobby")).toBe("/lobby");
  });
});

describe("updateProfileSchema", () => {
  it("accepts valid banner ids and trimmed taglines up to 60 chars", () => {
    const validBannerId = PLAYER_BANNERS[0]!.id;
    const parsed = updateProfileSchema.safeParse({
      banner: validBannerId,
      tagline: "  Radiant someday  ",
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.tagline).toBe("Radiant someday");
    }
  });

  it("allows clearing tagline to empty string", () => {
    const parsed = updateProfileSchema.safeParse({ tagline: "" });
    expect(parsed.success).toBe(true);
  });

  it("rejects unknown banners and taglines longer than 60 chars", () => {
    expect(
      updateProfileSchema.safeParse({ banner: "not-a-real-banner" }).success,
    ).toBe(false);
    expect(
      updateProfileSchema.safeParse({ tagline: "x".repeat(61) }).success,
    ).toBe(false);
  });
});
