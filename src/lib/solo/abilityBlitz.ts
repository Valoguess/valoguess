import { AGENTS } from "@/consts/agents";
import { AGENT_ABILITIES_DATA } from "./abilitiesData";
import { createPrng, hashSeed, seededShuffle } from "./prng";
import type {
  AbilityBlitzPublicView,
  AbilityBlitzState,
  AgentAbilityEntry,
  EndlessPersonalBest,
  EndlessRunStatus,
} from "./types";

export const ABILITY_BLITZ_MAX_HEARTS = 3;
export const ABILITY_BLITZ_HEART_MILESTONE = 10;
export const ABILITY_BLITZ_RECENT_WINDOW = 24;

export interface GeneratedAbilityRound {
  roundIndex: number;
  difficulty: "easy" | "medium" | "hard";
  target: AgentAbilityEntry;
  options: string[];
}

export function getAbilityBlitzDifficulty(
  roundIndex: number,
): "easy" | "medium" | "hard" {
  if (roundIndex < 4) return "easy";
  if (roundIndex < 10) return "medium";
  return "hard";
}

export function createInitialAbilityBlitzState(): AbilityBlitzState {
  return {
    currentRound: 0,
    heartsRemaining: ABILITY_BLITZ_MAX_HEARTS,
    combo: 0,
    currentRoundWrongPicks: [],
    recentAbilityIds: [],
    lastCleared: null,
  };
}

export function parseAbilityBlitzState(
  raw: Record<string, unknown> | null | undefined,
): AbilityBlitzState {
  const currentRound =
    typeof raw?.currentRound === "number" && Number.isFinite(raw.currentRound)
      ? Math.max(0, Math.trunc(raw.currentRound))
      : 0;
  const heartsRemaining =
    typeof raw?.heartsRemaining === "number" &&
    Number.isFinite(raw.heartsRemaining)
      ? Math.max(
          0,
          Math.min(ABILITY_BLITZ_MAX_HEARTS, Math.trunc(raw.heartsRemaining)),
        )
      : ABILITY_BLITZ_MAX_HEARTS;
  const combo =
    typeof raw?.combo === "number" && Number.isFinite(raw.combo)
      ? Math.max(0, Math.trunc(raw.combo))
      : 0;
  const currentRoundWrongPicks = Array.isArray(raw?.currentRoundWrongPicks)
    ? raw.currentRoundWrongPicks.filter(
        (item): item is string => typeof item === "string",
      )
    : [];
  const recentAbilityIds = Array.isArray(raw?.recentAbilityIds)
    ? raw.recentAbilityIds.filter(
        (item): item is string => typeof item === "string",
      )
    : [];

  let lastCleared: AbilityBlitzState["lastCleared"] = null;
  if (raw?.lastCleared && typeof raw.lastCleared === "object") {
    const c = raw.lastCleared as Record<string, unknown>;
    if (
      typeof c.roundIndex === "number" &&
      typeof c.abilityId === "string" &&
      typeof c.abilityName === "string" &&
      (c.slot === "C" || c.slot === "Q" || c.slot === "E" || c.slot === "X") &&
      typeof c.agentId === "string" &&
      typeof c.pointsEarned === "number" &&
      typeof c.heartRestored === "boolean"
    ) {
      lastCleared = {
        roundIndex: c.roundIndex,
        abilityId: c.abilityId,
        abilityName: c.abilityName,
        slot: c.slot,
        agentId: c.agentId,
        pointsEarned: c.pointsEarned,
        heartRestored: c.heartRestored,
      };
    }
  }

  return {
    currentRound,
    heartsRemaining,
    combo,
    currentRoundWrongPicks,
    recentAbilityIds,
    lastCleared,
  };
}

export function generateAbilityBlitzRound(
  seed: string,
  roundIndex: number,
  recentAbilityIds: string[],
): GeneratedAbilityRound {
  const rng = createPrng(hashSeed(`${seed}:ab:${roundIndex}`));
  const difficulty = getAbilityBlitzDifficulty(roundIndex);
  const recent = new Set(recentAbilityIds);

  const preferred = AGENT_ABILITIES_DATA.filter(
    (entry) => entry.difficulty === difficulty && !recent.has(entry.id),
  );
  const fallback = AGENT_ABILITIES_DATA.filter(
    (entry) => !recent.has(entry.id),
  );
  const pool =
    preferred.length > 0
      ? preferred
      : fallback.length > 0
        ? fallback
        : AGENT_ABILITIES_DATA;

  const target = seededShuffle(pool, rng)[0]!;
  const targetAgent = AGENTS.find((a) => a.id === target.agentId);
  const optionCount = difficulty === "hard" ? 6 : 4;

  const sameRoleDistractors =
    difficulty === "hard" && targetAgent
      ? seededShuffle(
          AGENTS.filter(
            (a) => a.id !== target.agentId && a.role === targetAgent.role,
          ),
          rng,
        ).map((a) => a.id)
      : [];

  const otherDistractors = seededShuffle(
    AGENTS.filter(
      (a) =>
        a.id !== target.agentId && !sameRoleDistractors.includes(a.id),
    ),
    rng,
  ).map((a) => a.id);

  const distractors = [...sameRoleDistractors, ...otherDistractors].slice(
    0,
    optionCount - 1,
  );
  const options = seededShuffle([target.agentId, ...distractors], rng);

  return {
    roundIndex,
    difficulty,
    target,
    options,
  };
}

export function computeAbilityBlitzPoints(
  difficulty: "easy" | "medium" | "hard",
  comboAfterCatch: number,
): number {
  const base = difficulty === "hard" ? 180 : difficulty === "medium" ? 130 : 90;
  const mult = 1 + Math.min(Math.max(0, comboAfterCatch - 1), 4) * 0.25;
  return Math.round(base * mult);
}

export function buildAbilityBlitzShareText(
  roundsCleared: number,
  score: number,
  bestCombo: number,
): string {
  return [
    `ValoGuess Ability Blitz`,
    `${roundsCleared} ${roundsCleared === 1 ? "ability" : "abilities"} nailed · ${score} pts`,
    `Best combo: ${bestCombo}x`,
    `https://valoguess.fun/lobby?mode=solo`,
  ].join("\n");
}

export function toAbilityBlitzPublicView(params: {
  runId: string;
  seed: string;
  status: EndlessRunStatus;
  roundsCleared: number;
  score: number;
  bestCombo: number;
  state: AbilityBlitzState;
  personalBest: EndlessPersonalBest;
  isNewBest?: boolean;
  resolveIconPath?: (entry: AgentAbilityEntry) => string;
}): AbilityBlitzPublicView {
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
    resolveIconPath = (entry) => entry.iconPath,
  } = params;
  const round = generateAbilityBlitzRound(
    seed,
    state.currentRound,
    state.recentAbilityIds,
  );

  return {
    runId,
    status,
    currentRound: state.currentRound,
    roundsCleared,
    maxHearts: ABILITY_BLITZ_MAX_HEARTS,
    heartsRemaining: state.heartsRemaining,
    score,
    combo: state.combo,
    bestCombo,
    difficulty: round.difficulty,
    iconPath: resolveIconPath(round.target),
    slot: round.difficulty === "hard" ? null : round.target.slot,
    abilityName: round.difficulty === "easy" ? round.target.name : null,
    shortHint: round.difficulty === "easy" ? round.target.shortHint : null,
    options: round.options,
    wrongPicks: state.currentRoundWrongPicks,
    lastCleared: state.lastCleared,
    failedRound:
      status === "FINISHED"
        ? {
            roundIndex: round.roundIndex,
            abilityName: round.target.name,
            slot: round.target.slot,
            agentId: round.target.agentId,
            shortHint: round.target.shortHint,
          }
        : null,
    personalBest,
    isNewBest,
    shareText:
      status === "FINISHED"
        ? buildAbilityBlitzShareText(roundsCleared, score, bestCombo)
        : null,
  };
}
