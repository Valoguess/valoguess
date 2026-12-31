import {
  MAP_CALLOUTS_BY_MAP,
  MAP_CALLOUTS_DATA,
} from "./mapCalloutsData";
import { createPrng, hashSeed, seededShuffle } from "./prng";
import type {
  EndlessPersonalBest,
  EndlessRunStatus,
  MapCalloutEntry,
  MapCalloutGuessReveal,
  MapCalloutPlayStyle,
  MapCalloutsPublicView,
  MapCalloutsState,
} from "./types";

export const MAP_CALLOUTS_MAX_HEARTS = 3;
export const MAP_CALLOUTS_HEART_MILESTONE = 10;
export const MAP_CALLOUTS_RECENT_WINDOW = 20;
export const MAP_CALLOUTS_MAX_ROUND_POINTS = 5000;
export const MAP_CALLOUTS_MAP_SCALE_METERS = 120;
export const MAP_CALLOUTS_BULLSEYE_RADIUS = 0.025;

export const AVAILABLE_MINIMAP_IDS = new Set([
  "abyss",
  "ascent",
  "bind",
  "breeze",
  "corrode",
  "fracture",
  "haven",
  "icebox",
  "lotus",
  "pearl",
  "split",
  "summit",
  "sunset",
]);

export interface GeneratedMapCalloutRound {
  roundIndex: number;
  style: MapCalloutPlayStyle;
  difficulty: "easy" | "medium" | "hard";
  target: MapCalloutEntry;
  options: { id: string; name: string }[];
}

export function getMapCalloutDifficulty(
  roundIndex: number,
): "easy" | "medium" | "hard" {
  if (roundIndex < 4) return "easy";
  if (roundIndex < 10) return "medium";
  return "hard";
}

export function createInitialMapCalloutsState(): MapCalloutsState {
  return {
    currentRound: 0,
    heartsRemaining: MAP_CALLOUTS_MAX_HEARTS,
    combo: 0,
    recentCalloutIds: [],
    lastCleared: null,
    lastGuess: null,
  };
}

function parseLastGuess(raw: unknown): MapCalloutGuessReveal | null {
  if (!raw || typeof raw !== "object") return null;
  const g = raw as Record<string, unknown>;
  if (
    typeof g.roundIndex !== "number" ||
    typeof g.mapId !== "string" ||
    typeof g.mapName !== "string" ||
    typeof g.minimapPath !== "string" ||
    typeof g.hasAssetPlaceholder !== "boolean" ||
    typeof g.calloutName !== "string" ||
    typeof g.zone !== "string" ||
    typeof g.guessX !== "number" ||
    typeof g.guessY !== "number" ||
    typeof g.targetX !== "number" ||
    typeof g.targetY !== "number" ||
    typeof g.distance !== "number" ||
    typeof g.metersOff !== "number" ||
    typeof g.threshold !== "number" ||
    typeof g.pointsEarned !== "number" ||
    typeof g.maxPoints !== "number" ||
    typeof g.hit !== "boolean" ||
    typeof g.heartRestored !== "boolean"
  ) {
    return null;
  }
  return {
    roundIndex: g.roundIndex,
    mapId: g.mapId,
    mapName: g.mapName,
    minimapPath: g.minimapPath,
    hasAssetPlaceholder: g.hasAssetPlaceholder,
    calloutName: g.calloutName,
    zone: g.zone,
    guessX: g.guessX,
    guessY: g.guessY,
    targetX: g.targetX,
    targetY: g.targetY,
    distance: g.distance,
    metersOff: g.metersOff,
    threshold: g.threshold,
    pointsEarned: g.pointsEarned,
    maxPoints: g.maxPoints,
    hit: g.hit,
    heartRestored: g.heartRestored,
  };
}

export function parseMapCalloutsState(
  raw: Record<string, unknown> | null | undefined,
): MapCalloutsState {
  const currentRound =
    typeof raw?.currentRound === "number" && Number.isFinite(raw.currentRound)
      ? Math.max(0, Math.trunc(raw.currentRound))
      : 0;
  const heartsRemaining =
    typeof raw?.heartsRemaining === "number" &&
    Number.isFinite(raw.heartsRemaining)
      ? Math.max(
          0,
          Math.min(MAP_CALLOUTS_MAX_HEARTS, Math.trunc(raw.heartsRemaining)),
        )
      : MAP_CALLOUTS_MAX_HEARTS;
  const combo =
    typeof raw?.combo === "number" && Number.isFinite(raw.combo)
      ? Math.max(0, Math.trunc(raw.combo))
      : 0;
  const recentCalloutIds = Array.isArray(raw?.recentCalloutIds)
    ? raw.recentCalloutIds.filter(
        (item): item is string => typeof item === "string",
      )
    : [];

  let lastCleared: MapCalloutsState["lastCleared"] = null;
  if (raw?.lastCleared && typeof raw.lastCleared === "object") {
    const c = raw.lastCleared as Record<string, unknown>;
    if (
      typeof c.roundIndex === "number" &&
      typeof c.mapName === "string" &&
      typeof c.calloutName === "string" &&
      typeof c.zone === "string" &&
      typeof c.pointsEarned === "number" &&
      typeof c.heartRestored === "boolean"
    ) {
      lastCleared = {
        roundIndex: c.roundIndex,
        mapName: c.mapName,
        calloutName: c.calloutName,
        zone: c.zone,
        pointsEarned: c.pointsEarned,
        distance: typeof c.distance === "number" ? c.distance : null,
        heartRestored: c.heartRestored,
      };
    }
  }

  return {
    currentRound,
    heartsRemaining,
    combo,
    recentCalloutIds,
    lastCleared,
    lastGuess: parseLastGuess(raw?.lastGuess),
  };
}

export function generateMapCalloutRound(
  seed: string,
  roundIndex: number,
  recentCalloutIds: string[],
): GeneratedMapCalloutRound {
  const rng = createPrng(hashSeed(`${seed}:map:${roundIndex}`));
  const difficulty = getMapCalloutDifficulty(roundIndex);
  const recent = new Set(recentCalloutIds);

  const availableEntries = MAP_CALLOUTS_DATA.filter((entry) =>
    AVAILABLE_MINIMAP_IDS.has(entry.mapId),
  );
  const sourcePool =
    availableEntries.length > 0 ? availableEntries : MAP_CALLOUTS_DATA;

  const preferred = sourcePool.filter(
    (entry) => entry.difficulty === difficulty && !recent.has(entry.id),
  );
  const fallback = sourcePool.filter((entry) => !recent.has(entry.id));
  const pool =
    preferred.length > 0
      ? preferred
      : fallback.length > 0
        ? fallback
        : sourcePool;

  const target = seededShuffle(pool, rng)[0]!;
  const style: MapCalloutPlayStyle = "PINPOINT";

  const sameMapOthers = seededShuffle(
    (MAP_CALLOUTS_BY_MAP.get(target.mapId) ?? []).filter(
      (entry) => entry.id !== target.id,
    ),
    rng,
  ).slice(0, 3);

  const options = seededShuffle(
    [target, ...sameMapOthers].map((entry) => ({
      id: entry.id,
      name: entry.name,
    })),
    rng,
  );

  return {
    roundIndex,
    style,
    difficulty,
    target,
    options,
  };
}

export function evaluateMapCalloutPinpoint(
  target: MapCalloutEntry,
  x: number,
  y: number,
  difficulty: "easy" | "medium" | "hard",
  comboAfterCatch: number,
): {
  hit: boolean;
  distance: number;
  metersOff: number;
  threshold: number;
  points: number;
} {
  void comboAfterCatch;
  const distance = Number(Math.hypot(x - target.x, y - target.y).toFixed(4));
  const metersOff = Number((distance * MAP_CALLOUTS_MAP_SCALE_METERS).toFixed(1));
  const threshold =
    difficulty === "hard"
      ? Math.max(target.radius * 1.15, 0.1)
      : difficulty === "medium"
        ? Math.max(target.radius * 1.4, 0.12)
        : Math.max(target.radius * 1.65, 0.14);
  const hit = distance <= threshold;

  let points = 0;
  if (distance <= MAP_CALLOUTS_BULLSEYE_RADIUS) {
    points = MAP_CALLOUTS_MAX_ROUND_POINTS;
  } else if (distance >= 0.65) {
    points = 0;
  } else {
    points = Math.max(
      0,
      Math.min(
        MAP_CALLOUTS_MAX_ROUND_POINTS,
        Math.round(
          MAP_CALLOUTS_MAX_ROUND_POINTS *
            Math.exp(-5.2 * (distance - MAP_CALLOUTS_BULLSEYE_RADIUS)),
        ),
      ),
    );
  }

  return {
    hit,
    distance,
    metersOff,
    threshold,
    points,
  };
}

export function computeMapCalloutChoicePoints(
  difficulty: "easy" | "medium" | "hard",
  comboAfterCatch: number,
): number {
  const base = difficulty === "hard" ? 180 : difficulty === "medium" ? 130 : 90;
  const mult = 1 + Math.min(Math.max(0, comboAfterCatch - 1), 4) * 0.25;
  return Math.round(base * mult);
}

export function buildMapCalloutsShareText(
  roundsCleared: number,
  score: number,
  bestCombo: number,
): string {
  return [
    `ValoGuess Map Callouts`,
    `${roundsCleared} ${roundsCleared === 1 ? "callout" : "callouts"} nailed · ${score.toLocaleString()} pts`,
    `Best combo: ${bestCombo}x`,
    `https://valoguess.fun/lobby?mode=solo`,
  ].join("\n");
}

export function toMapCalloutsPublicView(params: {
  runId: string;
  seed: string;
  status: EndlessRunStatus;
  roundsCleared: number;
  score: number;
  bestCombo: number;
  state: MapCalloutsState;
  personalBest: EndlessPersonalBest;
  isNewBest?: boolean;
}): MapCalloutsPublicView {
  const {
    runId,
    seed,
    status,
    roundsCleared,
    score,
    bestCombo,
    state,
    personalBest,
    isNewBest = false,
  } = params;
  const round = generateMapCalloutRound(
    seed,
    state.currentRound,
    state.recentCalloutIds,
  );

  return {
    runId,
    status,
    currentRound: state.currentRound,
    roundsCleared,
    maxHearts: MAP_CALLOUTS_MAX_HEARTS,
    heartsRemaining: state.heartsRemaining,
    score,
    combo: state.combo,
    bestCombo,
    difficulty: round.difficulty,
    style: round.style,
    mapId: round.target.mapId,
    mapName: round.target.mapName,
    minimapPath: round.target.minimapPath,
    hasAssetPlaceholder: !AVAILABLE_MINIMAP_IDS.has(round.target.mapId),
    targetCalloutName: round.target.name,
    targetZone: round.difficulty === "easy" ? round.target.zone : null,
    pinPosition: null,
    options: null,
    maxRoundPoints: MAP_CALLOUTS_MAX_ROUND_POINTS,
    lastCleared: state.lastCleared,
    lastGuess: state.lastGuess,
    failedRound:
      status === "FINISHED"
        ? state.lastGuess
          ? {
              roundIndex: state.lastGuess.roundIndex,
              mapName: state.lastGuess.mapName,
              calloutName: state.lastGuess.calloutName,
              zone: state.lastGuess.zone,
              x: state.lastGuess.targetX,
              y: state.lastGuess.targetY,
            }
          : {
              roundIndex: round.roundIndex,
              mapName: round.target.mapName,
              calloutName: round.target.name,
              zone: round.target.zone,
              x: round.target.x,
              y: round.target.y,
            }
        : null,
    personalBest,
    isNewBest,
    shareText:
      status === "FINISHED"
        ? buildMapCalloutsShareText(roundsCleared, score, bestCombo)
        : null,
  };
}
