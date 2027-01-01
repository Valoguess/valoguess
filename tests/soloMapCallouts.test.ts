import { describe, expect, it } from "vitest";
import {
  MAP_CALLOUT_BY_ID,
  MAP_CALLOUTS_BY_MAP,
  MAP_CALLOUTS_DATA,
} from "@/lib/solo/mapCalloutsData";
import {
  AVAILABLE_MINIMAP_IDS,
  MAP_CALLOUTS_MAP_SCALE_METERS,
  MAP_CALLOUTS_MAX_ROUND_POINTS,
  createInitialMapCalloutsState,
  evaluateMapCalloutPinpoint,
  generateMapCalloutRound,
  toMapCalloutsPublicView,
} from "@/lib/solo/mapCallouts";
import {
  INITIAL_MAP_VIEWPORT,
  MAP_ZOOM_STEP,
  getMapRotationDeg,
  getWheelZoomDelta,
  mapToRotated,
  rotatedToMap,
  viewportToMapCoords,
  zoomViewportAtPoint,
} from "@/lib/solo/mapViewTransform";

describe("Map Callout Pinpoint dataset & engine", () => {
  it("contains 250+ official callouts across all 13 maps with valid normalized coordinates", () => {
    expect(MAP_CALLOUTS_BY_MAP.size).toBe(13);
    expect(AVAILABLE_MINIMAP_IDS.size).toBe(13);
    expect(MAP_CALLOUTS_DATA.length).toBeGreaterThanOrEqual(250);

    const ids = new Set<string>();
    for (const entry of MAP_CALLOUTS_DATA) {
      expect(ids.has(entry.id)).toBe(false);
      ids.add(entry.id);
      expect(entry.x).toBeGreaterThanOrEqual(0.02);
      expect(entry.x).toBeLessThanOrEqual(0.98);
      expect(entry.y).toBeGreaterThanOrEqual(0.02);
      expect(entry.y).toBeLessThanOrEqual(0.98);
      expect(entry.minimapPath).toMatch(/^\/maps\/minimap\/[a-z]+\.webp$/);
    }

    const iceboxKitchen = MAP_CALLOUT_BY_ID.get("icebox:b-kitchen");
    expect(iceboxKitchen).toBeDefined();
    expect(iceboxKitchen!.x).toBeCloseTo(0.705, 2);
    expect(iceboxKitchen!.y).toBeCloseTo(0.465, 2);

    const sunsetElbow = MAP_CALLOUT_BY_ID.get("sunset:a-elbow");
    expect(sunsetElbow).toBeDefined();
    expect(sunsetElbow!.x).toBeGreaterThan(0.85);

    const sunsetLink = MAP_CALLOUT_BY_ID.get("sunset:a-link");
    expect(sunsetLink).toBeDefined();
    expect(sunsetLink!.x).toBeCloseTo(0.655, 2);
    expect(sunsetLink!.y).toBeCloseTo(0.285, 2);

    const corrodeMidBottom = MAP_CALLOUT_BY_ID.get("corrode:mid-bottom");
    expect(corrodeMidBottom).toBeDefined();
    expect(corrodeMidBottom!.x).toBeCloseTo(0.715, 2);
    expect(corrodeMidBottom!.y).toBeCloseTo(0.49, 2);

    const pearlMidConnector = MAP_CALLOUT_BY_ID.get("pearl:mid-connector");
    expect(pearlMidConnector).toBeDefined();
    expect(pearlMidConnector!.x).toBeCloseTo(0.565, 2);
    expect(pearlMidConnector!.y).toBeCloseTo(0.375, 2);

    const summitMidFountain = MAP_CALLOUT_BY_ID.get("summit:mid-fountain");
    expect(summitMidFountain).toBeDefined();
    expect(summitMidFountain!.x).toBeCloseTo(0.5105, 2);
    expect(summitMidFountain!.y).toBeCloseTo(0.5533, 2);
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
      round.target.x > 0.5 ? 0.01 : 0.99,
      round.target.y > 0.5 ? 0.01 : 0.99,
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

  it("inverts map rotations cleanly and preserves zoom anchor points", () => {
    const sample = { x: 0.7053, y: 0.4646 };
    for (const deg of [0, 90, 180, 270] as const) {
      const rot = mapToRotated(sample.x, sample.y, deg);
      const back = rotatedToMap(rot.x, rot.y, deg);
      expect(back.x).toBeCloseTo(sample.x, 4);
      expect(back.y).toBeCloseTo(sample.y, 4);
    }

    expect(getMapRotationDeg("ascent", "attack")).toBe(90);
    expect(getMapRotationDeg("ascent", "defend")).toBe(270);
    expect(getMapRotationDeg("icebox", "attack")).toBe(270);
    expect(getMapRotationDeg("icebox", "defend")).toBe(90);
    expect(getMapRotationDeg("sunset", "attack")).toBe(0);
    expect(getMapRotationDeg("sunset", "defend")).toBe(180);

    const zoomed = zoomViewportAtPoint(INITIAL_MAP_VIEWPORT, 2, 0.5, 0.5);
    expect(zoomed.zoom).toBe(2);
    expect(zoomed.tx).toBeCloseTo(-0.5, 4);
    expect(zoomed.ty).toBeCloseTo(-0.5, 4);

    const mapAtCenter = viewportToMapCoords(0.5, 0.5, zoomed, 90);
    const mapAtCenterUnzoomed = viewportToMapCoords(
      0.5,
      0.5,
      INITIAL_MAP_VIEWPORT,
      90,
    );
    expect(mapAtCenter.x).toBeCloseTo(mapAtCenterUnzoomed.x, 4);
    expect(mapAtCenter.y).toBeCloseTo(mapAtCenterUnzoomed.y, 4);

    const reset = zoomViewportAtPoint(zoomed, 0.5, 0.25, 0.75);
    expect(reset).toEqual(INITIAL_MAP_VIEWPORT);

    const corner = zoomViewportAtPoint(INITIAL_MAP_VIEWPORT, 3, 0, 0);
    expect(corner.tx).toBe(0);
    expect(corner.ty).toBe(0);
  });

  it("uses 0.2x button steps and proportional wheel zoom deltas", () => {
    expect(MAP_ZOOM_STEP).toBe(0.2);
    expect(getWheelZoomDelta(0)).toBe(0);
    expect(getWheelZoomDelta(-20)).toBeCloseTo(0.08, 4);
    expect(getWheelZoomDelta(-100)).toBeCloseTo(0.15, 4);
    expect(getWheelZoomDelta(400)).toBeCloseTo(-0.2, 4);
  });
});
