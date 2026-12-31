import { AGENTS } from "@/consts/agents";
import {
  SOLO_TRAITS,
  pickUnambiguousImposterQuartet,
  type SoloTraitDifficulty,
} from "./agentTraits";
import {
  createPrng,
  getNextResetIso,
  getPuzzleNumber,
  hashSeed,
  seededShuffle,
} from "./prng";
import type {
  ImposterAttemptState,
  ImposterPublicView,
  ImposterRoundResult,
  SoloAttemptStatus,
  SoloRankTier,
  SoloStreakStats,
} from "./types";

export const IMPOSTER_TOTAL_ROUNDS = 5;
export const IMPOSTER_MAX_HEARTS = 2;

export interface GeneratedImposterRound {
  roundIndex: number;
  traitId: string;
  ruleLabel: string;
  ruleCategory: string;
  difficulty: "easy" | "medium" | "hard";
  agentIds: string[];
  imposterAgentId: string;
}

export interface GeneratedImposterPuzzle {
  dateKey: string;
  puzzleNumber: number;
  rounds: GeneratedImposterRound[];
}

const ROUND_DIFFICULTIES: readonly {
  label: "easy" | "medium" | "hard";
  traitDifficulty: SoloTraitDifficulty;
}[] = [
  { label: "easy", traitDifficulty: "low" },
  { label: "easy", traitDifficulty: "low" },
  { label: "medium", traitDifficulty: "medium" },
  { label: "medium", traitDifficulty: "medium" },
  { label: "hard", traitDifficulty: "high" },
];

export function createInitialImposterState(): ImposterAttemptState {
  return {
    currentRound: 0,
    heartsRemaining: IMPOSTER_MAX_HEARTS,
    roundPicks: {},
    clearedRounds: [],
  };
}

export function parseImposterState(
  raw: Record<string, unknown> | null | undefined,
): ImposterAttemptState {
  const currentRound =
    typeof raw?.currentRound === "number" && Number.isFinite(raw.currentRound)
      ? Math.max(0, Math.min(IMPOSTER_TOTAL_ROUNDS, Math.trunc(raw.currentRound)))
      : 0;
  const heartsRemaining =
    typeof raw?.heartsRemaining === "number" &&
    Number.isFinite(raw.heartsRemaining)
      ? Math.max(0, Math.min(IMPOSTER_MAX_HEARTS, Math.trunc(raw.heartsRemaining)))
      : IMPOSTER_MAX_HEARTS;

  const roundPicks: Record<string, string[]> = {};
  if (raw?.roundPicks && typeof raw.roundPicks === "object") {
    for (const [key, value] of Object.entries(
      raw.roundPicks as Record<string, unknown>,
    )) {
      if (Array.isArray(value)) {
        roundPicks[key] = value.filter((item): item is string => typeof item === "string");
      }
    }
  }

  const clearedRounds = Array.isArray(raw?.clearedRounds)
    ? raw.clearedRounds.filter(
        (item): item is number => typeof item === "number" && Number.isInteger(item),
      )
    : [];

  return {
    currentRound,
    heartsRemaining,
    roundPicks,
    clearedRounds,
  };
}

export function generateDailyImposter(
  dateKey: string,
  secretSalt = "",
): GeneratedImposterPuzzle {
  const puzzleNumber = getPuzzleNumber(dateKey);
  const saltPart = secretSalt ? `:${secretSalt}` : "";
  const rng = createPrng(hashSeed(`imposter-${dateKey}${saltPart}`));
  const usedTraitIds = new Set<string>();
  const usedImposterIds = new Set<string>();

  const rounds: GeneratedImposterRound[] = [];

  const dailyPool = SOLO_TRAITS.filter((trait) => trait.pool !== "endless");

  for (let roundIndex = 0; roundIndex < IMPOSTER_TOTAL_ROUNDS; roundIndex++) {
    const spec = ROUND_DIFFICULTIES[roundIndex]!;

    const tryPickFromPool = (pool: typeof SOLO_TRAITS) => {
      const candidates = seededShuffle(
        pool.filter((trait) => !usedTraitIds.has(trait.id)),
        rng,
      );
      for (const trait of candidates) {
        const quartet = pickUnambiguousImposterQuartet(
          trait,
          rng,
          usedImposterIds,
        );
        if (quartet) {
          return { trait, quartet };
        }
      }
      return null;
    };

    const chosen =
      tryPickFromPool(
        dailyPool.filter((trait) => trait.difficulty === spec.traitDifficulty),
      ) ??
      tryPickFromPool(dailyPool) ??
      tryPickFromPool(SOLO_TRAITS);

    if (!chosen) {
      throw new Error(`No eligible unambiguous trait available for imposter round ${roundIndex}`);
    }

    usedTraitIds.add(chosen.trait.id);
    usedImposterIds.add(chosen.quartet.imposterAgentId);

    rounds.push({
      roundIndex,
      traitId: chosen.trait.id,
      ruleLabel: chosen.trait.imposterRule,
      ruleCategory: chosen.trait.category,
      difficulty: spec.label,
      agentIds: chosen.quartet.agentIds,
      imposterAgentId: chosen.quartet.imposterAgentId,
    });
  }

  return {
    dateKey,
    puzzleNumber,
    rounds,
  };
}

export function computeImposterScore(
  roundsCleared: number,
  heartsRemaining: number,
  won: boolean,
): { score: number; rankTier: SoloRankTier } {
  const base = Math.max(0, roundsCleared) * 180;
  const heartBonus = won ? Math.max(0, heartsRemaining) * 150 : 0;
  const score = base + heartBonus;

  if (!won) {
    return { score, rankTier: "UNRANKED" };
  }
  if (heartsRemaining >= IMPOSTER_MAX_HEARTS) {
    return { score, rankTier: "RADIANT" };
  }
  if (heartsRemaining === 1) {
    return { score, rankTier: "IMMORTAL" };
  }
  return { score, rankTier: "DIAMOND" };
}

export function buildImposterShareText(
  puzzleNumber: number,
  won: boolean,
  rounds: ImposterRoundResult[],
  heartsRemaining: number,
  streak: number,
): string {
  const icons = rounds
    .map((round) => {
      if (round.cleared && round.wrongPicks.length === 0) return "🟩";
      if (round.cleared) return "🟨";
      return "🟥";
    })
    .join("");
  const hearts = "❤️".repeat(Math.max(0, heartsRemaining));
  const clearedCount = rounds.filter((round) => round.cleared).length;
  const streakPart = streak > 0 ? ` · 🔥 ${streak}d` : "";
  const statusLabel = won
    ? `Cleared ${clearedCount}/${IMPOSTER_TOTAL_ROUNDS}`
    : `${clearedCount}/${IMPOSTER_TOTAL_ROUNDS}`;
  return `ValoGuess Imposter #${puzzleNumber}\n${statusLabel} · ${icons}${hearts ? ` ${hearts}` : ""}${streakPart}\nhttps://valoguess.fun`;
}

export function toImposterPublicView(
  puzzle: GeneratedImposterPuzzle,
  attempt: {
    status: SoloAttemptStatus;
    score: number;
    state: ImposterAttemptState;
  },
  streak: SoloStreakStats,
  now: Date = new Date(),
): ImposterPublicView {
  const finished = attempt.status !== "IN_PROGRESS";
  const clearedSet = new Set(attempt.state.clearedRounds);

  const rounds: ImposterRoundResult[] = puzzle.rounds.map((round) => {
    const cleared = clearedSet.has(round.roundIndex);
    const reveal = cleared || finished;
    const wrongPicks = attempt.state.roundPicks[String(round.roundIndex)] ?? [];

    return {
      roundIndex: round.roundIndex,
      agentIds: round.agentIds,
      wrongPicks,
      cleared,
      imposterAgentId: reveal ? round.imposterAgentId : null,
      ruleLabel: reveal ? round.ruleLabel : null,
      ruleCategory: reveal ? round.ruleCategory : null,
      difficulty: round.difficulty,
    };
  });

  const { rankTier } = finished
    ? computeImposterScore(
        attempt.state.clearedRounds.length,
        attempt.state.heartsRemaining,
        attempt.status === "WON",
      )
    : { rankTier: "UNRANKED" as SoloRankTier };

  return {
    mode: "DAILY_IMPOSTER",
    dateKey: puzzle.dateKey,
    puzzleNumber: puzzle.puzzleNumber,
    nextResetAt: getNextResetIso(now),
    status: attempt.status,
    totalRounds: IMPOSTER_TOTAL_ROUNDS,
    maxHearts: IMPOSTER_MAX_HEARTS,
    heartsRemaining: attempt.state.heartsRemaining,
    currentRound: attempt.state.currentRound,
    rounds,
    score: attempt.score,
    rankTier,
    shareText: finished
      ? buildImposterShareText(
          puzzle.puzzleNumber,
          attempt.status === "WON",
          rounds,
          attempt.state.heartsRemaining,
          streak.currentStreak,
        )
      : null,
    streak,
  };
}
