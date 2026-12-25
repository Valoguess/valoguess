import { describe, expect, it } from "vitest";
import { decodeMatchId, encodeMatchId } from "@/lib/matchSlug";

describe("matchSlug", () => {
  it("encodes UUIDv7 values into 22-char URL-safe slugs and decodes them losslessly", () => {
    const id = "019b583e-6f12-7c9a-9e12-4a5b6c7d8e9f";
    const slug = encodeMatchId(id);
    expect(slug).toHaveLength(22);
    expect(slug).toMatch(/^[A-Za-z0-9_-]{22}$/);
    expect(decodeMatchId(slug)).toBe(id);
  });

  it("accepts raw UUIDs for backward compatibility", () => {
    const id = "019B583E-6F12-7C9A-9E12-4A5B6C7D8E9F";
    expect(decodeMatchId(id)).toBe(id.toLowerCase());
  });

  it("rejects invalid slugs and returns non-UUID input unchanged on encode", () => {
    expect(decodeMatchId("not-a-valid-slug")).toBeNull();
    expect(decodeMatchId("")).toBeNull();
    expect(decodeMatchId("a".repeat(21))).toBeNull();
    expect(encodeMatchId("custom-id")).toBe("custom-id");
  });
});
