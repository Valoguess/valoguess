import { describe, expect, it } from "vitest";
import { MAP_CALLOUTS_DATA, MAP_CALLOUTS_BY_MAP } from "@/lib/solo/mapCalloutsData";
import {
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

  it("evaluates pinpoint hits and redacts hidden answers while IN_PROGRESS", () => {
    const state = createInitialMapCalloutsState();
    const pb = { bestScore: 0, bestRounds: 0, bestCombo: 0, totalRuns: 0 };

    const pinpointRound = generateMapCalloutRound("map-seed", 0, []);
    expect(pinpointRound.style).toBe("PINPOINT");

    const bullseye = evaluateMapCalloutPinpoint(
      pinpointRound.target,
      pinpointRound.target.x,
      pinpointRound.target.y,
      pinpointRound.difficulty,
      1,
    );
    expect(bullseye.hit).toBe(true);
    expect(bullseye.distance).toBe(0);
    expect(bullseye.points).toBeGreaterThan(100);

    const miss = evaluateMapCalloutPinpoint(
      pinpointRound.target,
      0.01,
      0.99,
      pinpointRound.difficulty,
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
    expect(activePinpoint.targetCalloutName).toBe(pinpointRound.target.name);
    expect(activePinpoint.pinPosition).toBeNull();
    expect(activePinpoint.failedRound).toBeNull();

    const choiceRound = generateMapCalloutRound("map-seed", 1, []);
    expect(choiceRound.style).toBe("CHOICE");
    expect(choiceRound.options).toHaveLength(4);
    expect(new Set(choiceRound.options.map((o) => o.id)).size).toBe(4);
    expect(choiceRound.options.some((o) => o.id === choiceRound.target.id)).toBe(true);

    const activeChoice = toMapCalloutsPublicView({
      runId: "r1",
      seed: "map-seed",
      status: "IN_PROGRESS",
      roundsCleared: 1,
      score: 120,
      bestCombo: 1,
      state: { ...state, currentRound: 1 },
      personalBest: pb,
    });
    expect(activeChoice.targetCalloutName).toBeNull();
    expect(activeChoice.pinPosition).not.toBeNull();
    expect(activeChoice.options).toHaveLength(4);
  });
});
