import {
  SOLO_TRAITS,
  pickUnambiguousImposterQuartet,
  type SoloTraitDifficulty,
} from "./agentTraits";
import { createPrng, hashSeed, seededShuffle } from "./prng";
import type {
  EndlessImposterClearedInfo,
  EndlessImposterPublicView,
  EndlessImposterState,
  EndlessPersonalBest,
  EndlessRunStatus,
} from "./types";

export const ENDLESS_IMPOSTER_MAX_HEARTS = 3;
export const ENDLESS_HEART_MILESTONE = 10;
export const RECENT_TRAIT_WINDOW = 8;
export const RECENT_IMPOSTER_WINDOW = 5;

export interface GeneratedEndlessRound {
  roundIndex: number;
  traitId: string;
  ruleLabel: string;
  ruleCategory: string;
  difficulty: "easy" | "medium" | "hard";
  agentIds: string[];
  imposterAgentId: string;
}

export function getEndlessRoundDifficulty(roundIndex: number): {
  label: "easy" | "medium" | "hard";
  traitDifficulty: SoloTraitDifficulty;
} {
  if (roundIndex < 3) {
    return { label: "easy", traitDifficulty: "low" };
  }
  if (roundIndex < 8) {
    return { label: "medium", traitDifficulty: "medium" };
  }
  return { label: "hard", traitDifficulty: "high" };
}

export function createInitialEndlessImposterState(): EndlessImposterState {
  return {
    currentRound: 0,
    heartsRemaining: ENDLESS_IMPOSTER_MAX_HEARTS,
    combo: 0,
    currentRoundWrongPicks: [],
    recentTraitIds: [],
    recentImposterIds: [],
    lastCleared: null,
  };
}

export function parseEndlessImposterState(
  raw: Record<string, unknown> | null | undefined,
): EndlessImposterState {
  const currentRound =
    typeof raw?.currentRound === "number" && Number.isFinite(raw.currentRound)
      ? Math.max(0, Math.trunc(raw.currentRound))
      : 0;
  const heartsRemaining =
    typeof raw?.heartsRemaining === "number" &&
    Number.isFinite(raw.heartsRemaining)
      ? Math.max(
          0,
          Math.min(ENDLESS_IMPOSTER_MAX_HEARTS, Math.trunc(raw.heartsRemaining)),
        )
      : ENDLESS_IMPOSTER_MAX_HEARTS;
  const combo =
    typeof raw?.combo === "number" && Number.isFinite(raw.combo)
      ? Math.max(0, Math.trunc(raw.combo))
      : 0;
  const currentRoundWrongPicks = Array.isArray(raw?.currentRoundWrongPicks)
    ? raw.currentRoundWrongPicks.filter(
        (item): item is string => typeof item === "string",
      )
    : [];
  const recentTraitIds = Array.isArray(raw?.recentTraitIds)
    ? raw.recentTraitIds.filter(
        (item): item is string => typeof item === "string",
      )
    : [];
  const recentImposterIds = Array.isArray(raw?.recentImposterIds)
    ? raw.recentImposterIds.filter(
        (item): item is string => typeof item === "string",
      )
    : [];

  let lastCleared: EndlessImposterClearedInfo | null = null;
  if (raw?.lastCleared && typeof raw.lastCleared === "object") {
    const candidate = raw.lastCleared as Record<string, unknown>;
    if (
      typeof candidate.roundIndex === "number" &&
      Array.isArray(candidate.agentIds) &&
      typeof candidate.imposterAgentId === "string" &&
      typeof candidate.ruleLabel === "string" &&
      typeof candidate.ruleCategory === "string" &&
      typeof candidate.pointsEarned === "number" &&
      typeof candidate.heartRestored === "boolean"
    ) {
      lastCleared = {
        roundIndex: candidate.roundIndex,
        agentIds: candidate.agentIds.filter(
          (item): item is string => typeof item === "string",
        ),
        imposterAgentId: candidate.imposterAgentId,
        ruleLabel: candidate.ruleLabel,
        ruleCategory: candidate.ruleCategory,
        pointsEarned: candidate.pointsEarned,
        heartRestored: candidate.heartRestored,
      };
    }
  }

  return {
    currentRound,
    heartsRemaining,
    combo,
    currentRoundWrongPicks,
    recentTraitIds,
    recentImposterIds,
    lastCleared,
  };
}

export function generateEndlessImposterRound(
  seed: string,
  roundIndex: number,
  recentTraitIds: string[],
  recentImposterIds: string[],
): GeneratedEndlessRound {
  const rng = createPrng(hashSeed(`${seed}:r${roundIndex}`));
  const spec = getEndlessRoundDifficulty(roundIndex);
  const recentTraits = new Set(recentTraitIds);
  const recentImposters = new Set(recentImposterIds);

  const tryPick = (
    pool: typeof SOLO_TRAITS,
    avoidRecentTraits: boolean,
    avoidRecentImposters: boolean,
  ) => {
    const blockedImposters = avoidRecentImposters
      ? recentImposters
      : new Set<string>();
    const candidates = seededShuffle(
      pool.filter((trait) => !avoidRecentTraits || !recentTraits.has(trait.id)),
      rng,
    );
    for (const trait of candidates) {
      const quartet = pickUnambiguousImposterQuartet(
        trait,
        rng,
        blockedImposters,
      );
      if (quartet) {
        return { trait, quartet };
      }
    }
    return null;
  };

  const endlessPool = SOLO_TRAITS.filter((trait) => trait.pool === "endless");
  const sharedPool = SOLO_TRAITS.filter((trait) => trait.pool !== "daily");

  const chosen =
    tryPick(
      endlessPool.filter((trait) => trait.difficulty === spec.traitDifficulty),
      true,
      true,
    ) ??
    tryPick(
      sharedPool.filter((trait) => trait.difficulty === spec.traitDifficulty),
      true,
      true,
    ) ??
    tryPick(endlessPool, true, true) ??
    tryPick(sharedPool, true, true) ??
    tryPick(SOLO_TRAITS, true, true) ??
    tryPick(SOLO_TRAITS, true, false) ??
    tryPick(SOLO_TRAITS, false, false);

  if (!chosen) {
    throw new Error(`No eligible unambiguous trait for endless imposter round ${roundIndex}`);
  }

  return {
    roundIndex,
    traitId: chosen.trait.id,
    ruleLabel: chosen.trait.imposterRule,
    ruleCategory: chosen.trait.category,
    difficulty: spec.label,
    agentIds: chosen.quartet.agentIds,
    imposterAgentId: chosen.quartet.imposterAgentId,
  };
}

export function getEndlessComboMultiplier(combo: number): number {
  return 1 + Math.min(Math.max(0, combo - 1), 4) * 0.25;
}

export function computeEndlessRoundPoints(
  difficulty: "easy" | "medium" | "hard",
  comboAfterCatch: number,
): number {
  const base =
    difficulty === "hard" ? 200 : difficulty === "medium" ? 150 : 100;
  return Math.round(base * getEndlessComboMultiplier(comboAfterCatch));
}

export function buildEndlessImposterShareText(
  roundsCleared: number,
  score: number,
  bestCombo: number,
): string {
  return [
    `ValoGuess Imposter Endless`,
    `${roundsCleared} ${roundsCleared === 1 ? "round" : "rounds"} cleared · ${score} pts`,
    `Best combo: ${bestCombo}x`,
    `https://valoguess.fun/lobby?mode=solo`,
  ].join("\n");
}

export function toEndlessImposterPublicView(params: {
  runId: string;
  seed: string;
  status: EndlessRunStatus;
  roundsCleared: number;
  score: number;
  bestCombo: number;
  state: EndlessImposterState;
  personalBest: EndlessPersonalBest;
  isNewBest?: boolean;
}): EndlessImposterPublicView {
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
  const round = generateEndlessImposterRound(
    seed,
    state.currentRound,
    state.recentTraitIds,
    state.recentImposterIds,
  );

  return {
    runId,
    status,
    currentRound: state.currentRound,
    roundsCleared,
    maxHearts: ENDLESS_IMPOSTER_MAX_HEARTS,
    heartsRemaining: state.heartsRemaining,
    score,
    combo: state.combo,
    bestCombo,
    difficulty: round.difficulty,
    agentIds: round.agentIds,
    wrongPicks: state.currentRoundWrongPicks,
    lastCleared: state.lastCleared,
    failedRound:
      status === "FINISHED"
        ? {
            roundIndex: round.roundIndex,
            agentIds: round.agentIds,
            imposterAgentId: round.imposterAgentId,
            ruleLabel: round.ruleLabel,
          }
        : null,
    personalBest,
    isNewBest,
    shareText:
      status === "FINISHED"
        ? buildEndlessImposterShareText(roundsCleared, score, bestCombo)
        : null,
  };
}
