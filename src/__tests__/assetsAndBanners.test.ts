import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { PLAYER_BANNERS, getPlayerBanner } from "@/consts/banners";
import { getCalloutsWordAsset } from "@/consts/calloutsAssets";

const PUBLIC_DIR = path.resolve(import.meta.dirname, "../../public");

describe("PLAYER_BANNERS", () => {
  it("returns exact banner for known ids and deterministic fallback for legacy ids", () => {
    expect(getPlayerBanner("savewidejoy").id).toBe("savewidejoy");
    const legacyA = getPlayerBanner("chamber");
    const legacyB = getPlayerBanner("chamber");
    expect(legacyA.id).toBe(legacyB.id);
    expect(PLAYER_BANNERS.some((b) => b.id === legacyA.id)).toBe(true);
    expect(getPlayerBanner(null).id).toBe(PLAYER_BANNERS[0]!.id);
  });

  it("has card, wide, and large webp files on disk for every banner", () => {
    for (const banner of PLAYER_BANNERS) {
      for (const relPath of [banner.cardPath, banner.widePath, banner.largePath]) {
        const fullPath = path.join(PUBLIC_DIR, relPath);
        expect(fs.existsSync(fullPath), `Missing ${relPath}`).toBe(true);
      }
    }
  });
});

describe("getCalloutsWordAsset", () => {
  it("resolves known assets to files that exist on disk", () => {
    const asset = getCalloutsWordAsset("Ascent");
    expect(asset).toBeDefined();
    expect(fs.existsSync(path.join(PUBLIC_DIR, asset!.src))).toBe(true);
  });

  it("returns null for words without visual assets", () => {
    expect(getCalloutsWordAsset("TotallyUnknownWord123")).toBeNull();
  });
});
