import {
  MAP_CALLOUTS_BY_MAP,
  MAP_CALLOUTS_DATA,
} from "./mapCalloutsData";
import { createPrng, hashSeed, seededShuffle } from "./prng";
import type {
  EndlessPersonalBest,
  EndlessRunStatus,
  MapCalloutEntry,
  MapCalloutPlayStyle,
  MapCalloutsPublicView,
  MapCalloutsState,
} from "./types";

export const MAP_CALLOUTS_MAX_HEARTS = 3;
export const MAP_CALLOUTS_HEART_MILESTONE = 10;
export const MAP_CALLOUTS_RECENT_WINDOW = 20;

const AVAILABLE_MINIMAP_IDS = new Set([
  "ascent",
  "bind",
  "breeze",
  "fracture",
  "haven",
  "icebox",
  "lotus",
  "pearl",
  "split",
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

  const preferred = MAP_CALLOUTS_DATA.filter(
    (entry) => entry.difficulty === difficulty && !recent.has(entry.id),
  );
  const fallback = MAP_CALLOUTS_DATA.filter((entry) => !recent.has(entry.id));
  const pool =
    preferred.length > 0
      ? preferred
      : fallback.length > 0
        ? fallback
        : MAP_CALLOUTS_DATA;

  const target = seededShuffle(pool, rng)[0]!;
  const style: MapCalloutPlayStyle =
    roundIndex % 2 === 0 ? "PINPOINT" : "CHOICE";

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
): { hit: boolean; distance: number; points: number } {
  const dx = x - target.x;
  const dy = y - target.y;
  const distance = Number(Math.sqrt(dx * dx + dy * dy).toFixed(4));
  const threshold =
    difficulty === "hard"
      ? target.radius * 0.9
      : difficulty === "medium"
        ? target.radius * 1.1
        : target.radius * 1.3;
  const hit = distance <= threshold;
  if (!hit) {
    return { hit: false, distance, points: 0 };
  }
  const precisionBonus = Math.max(0, Math.round((1 - distance / threshold) * 50));
  const base = difficulty === "hard" ? 200 : difficulty === "medium" ? 150 : 100;
  const mult = 1 + Math.min(Math.max(0, comboAfterCatch - 1), 4) * 0.25;
  return {
    hit: true,
    distance,
    points: Math.round((base + precisionBonus) * mult),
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
    `${roundsCleared} ${roundsCleared === 1 ? "callout" : "callouts"} nailed · ${score} pts`,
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
    targetCalloutName: round.style === "PINPOINT" ? round.target.name : null,
    targetZone: round.style === "PINPOINT" ? round.target.zone : null,
    pinPosition:
      round.style === "CHOICE"
        ? { x: round.target.x, y: round.target.y }
        : null,
    options: round.style === "CHOICE" ? round.options : null,
    lastCleared: state.lastCleared,
    failedRound:
      status === "FINISHED"
        ? {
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
