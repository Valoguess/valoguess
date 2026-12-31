import { describe, expect, it } from "vitest";
import { MAP_CALLOUTS_DATA, MAP_CALLOUTS_BY_MAP } from "@/lib/solo/mapCalloutsData";
import {
  AVAILABLE_MINIMAP_IDS,
  MAP_CALLOUTS_MAP_SCALE_METERS,
  MAP_CALLOUTS_MAX_ROUND_POINTS,
  createInitialMapCalloutsState,
  evaluateMapCalloutPinpoint,
  generateMapCalloutRound,
  toMapCalloutsPublicView,
} from "@/lib/solo/mapCallouts";

describe("Map Callout Pinpoint dataset & engine", () => {
  it("contains 120+ callouts across 12 maps with valid normalized coordinates", () => {
    expect(MAP_CALLOUTS_BY_MAP.size).toBe(12);
    expect(MAP_CALLOUTS_DATA.length).toBeGreaterThanOrEqual(120);

    const ids = new Set<string>();
    for (const entry of MAP_CALLOUTS_DATA) {
      expect(ids.has(entry.id)).toBe(false);
      ids.add(entry.id);
      expect(entry.x).toBeGreaterThanOrEqual(0.05);
      expect(entry.x).toBeLessThanOrEqual(0.95);
      expect(entry.y).toBeGreaterThanOrEqual(0.05);
      expect(entry.y).toBeLessThanOrEqual(0.95);
      expect(entry.minimapPath).toMatch(/^\/maps\/minimap\/[a-z]+\.webp$/);
    }
  });

  it("generates PINPOINT rounds on available minimaps and scores by closeness", () => {
    const state = createInitialMapCalloutsState();
    const pb = { bestScore: 0, bestRounds: 0, bestCombo: 0, totalRuns: 0 };

    for (let i = 0; i < 6; i++) {
      const round = generateMapCalloutRound("map-seed", i, []);
      expect(round.style).toBe("PINPOINT");
      expect(AVAILABLE_MINIMAP_IDS.has(round.target.mapId)).toBe(true);
    }

    const round = generateMapCalloutRound("map-seed", 0, []);

    const bullseye = evaluateMapCalloutPinpoint(
      round.target,
      round.target.x,
      round.target.y,
      round.difficulty,
      1,
    );
    expect(bullseye.hit).toBe(true);
    expect(bullseye.distance).toBe(0);
    expect(bullseye.metersOff).toBe(0);
    expect(bullseye.points).toBe(MAP_CALLOUTS_MAX_ROUND_POINTS);

    const near = evaluateMapCalloutPinpoint(
      round.target,
      Math.min(0.99, round.target.x + 0.08),
      round.target.y,
      round.difficulty,
      1,
    );
    const far = evaluateMapCalloutPinpoint(
      round.target,
      Math.min(0.99, round.target.x + 0.25),
      round.target.y,
      round.difficulty,
      1,
    );
    expect(near.metersOff).toBeCloseTo(
      near.distance * MAP_CALLOUTS_MAP_SCALE_METERS,
      1,
    );
    expect(near.points).toBeGreaterThan(far.points);
    expect(far.hit).toBe(false);

    const miss = evaluateMapCalloutPinpoint(
      round.target,
      0.01,
      0.99,
      round.difficulty,
      1,
    );
    expect(miss.hit).toBe(false);
    expect(miss.points).toBe(0);

    const activePinpoint = toMapCalloutsPublicView({
      runId: "r1",
      seed: "map-seed",
      status: "IN_PROGRESS",
      roundsCleared: 0,
      score: 0,
      bestCombo: 0,
      state,
      personalBest: pb,
    });
    expect(activePinpoint.targetCalloutName).toBe(round.target.name);
    expect(activePinpoint.maxRoundPoints).toBe(MAP_CALLOUTS_MAX_ROUND_POINTS);
    expect(activePinpoint.pinPosition).toBeNull();
    expect(activePinpoint.lastGuess).toBeNull();
    expect(activePinpoint.failedRound).toBeNull();
  });
});
