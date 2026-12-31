import { AGENTS } from "@/consts/agents";
import { SOLO_TRAITS, evaluateSoloTrait } from "./agentTraits";
import {
  createPrng,
  getNextResetIso,
  getPuzzleNumber,
  hashSeed,
  seededShuffle,
} from "./prng";
import type {
  CasefileAttemptState,
  CasefilePublicView,
  CasefileQuestionItem,
  SoloAttemptStatus,
  SoloRankTier,
  SoloStreakStats,
} from "./types";

export const CASEFILE_MAX_QUESTIONS = 4;
export const CASEFILE_MAX_GUESSES = 1;
export const CASEFILE_DECK_SIZE = 16;

export interface GeneratedCasefilePuzzle {
  dateKey: string;
  puzzleNumber: number;
  secretAgentId: string;
  deck: CasefileQuestionItem[];
}

export function createInitialCasefileState(): CasefileAttemptState {
  return {
    asked: [],
    guesses: [],
  };
}

export function parseCasefileState(
  raw: Record<string, unknown> | null | undefined,
): CasefileAttemptState {
  const asked = Array.isArray(raw?.asked)
    ? raw.asked.filter(
        (entry): entry is CasefileAttemptState["asked"][number] =>
          Boolean(entry) &&
          typeof entry === "object" &&
          typeof (entry as Record<string, unknown>).questionId === "string" &&
          typeof (entry as Record<string, unknown>).label === "string" &&
          ((entry as Record<string, unknown>).answer === "YES" ||
            (entry as Record<string, unknown>).answer === "NO"),
      )
    : [];
  const guesses = Array.isArray(raw?.guesses)
    ? raw.guesses.filter((entry): entry is string => typeof entry === "string")
    : [];

  return { asked, guesses };
}

export function generateDailyCasefile(
  dateKey: string,
  secretSalt = "",
): GeneratedCasefilePuzzle {
  const puzzleNumber = getPuzzleNumber(dateKey);
  const cycleIndex = Math.floor((puzzleNumber - 1) / AGENTS.length);
  const slotIndex = (puzzleNumber - 1) % AGENTS.length;
  const saltPart = secretSalt ? `:${secretSalt}` : "";

  const cycleRng = createPrng(
    hashSeed(`casefile-cycle-${cycleIndex}${saltPart}`),
  );
  const cycleOrder = seededShuffle(AGENTS, cycleRng);
  const secretAgent = cycleOrder[slotIndex]!;

  const deckRng = createPrng(hashSeed(`casefile-deck-${dateKey}${saltPart}`));
  const yesPool = seededShuffle(
    SOLO_TRAITS.filter((trait) => evaluateSoloTrait(trait.id, secretAgent.id)),
    deckRng,
  );
  const noPool = seededShuffle(
    SOLO_TRAITS.filter((trait) => !evaluateSoloTrait(trait.id, secretAgent.id)),
    deckRng,
  );

  const chosenYes = yesPool.slice(0, Math.min(6, yesPool.length));
  const chosenNo = noPool.slice(0, Math.min(6, noPool.length));
  const chosenIds = new Set([
    ...chosenYes.map((t) => t.id),
    ...chosenNo.map((t) => t.id),
  ]);
  const remainder = seededShuffle(
    SOLO_TRAITS.filter((trait) => !chosenIds.has(trait.id)),
    deckRng,
  );

  const combined = [...chosenYes, ...chosenNo, ...remainder].slice(
    0,
    CASEFILE_DECK_SIZE,
  );
  const deck = seededShuffle(combined, deckRng).map((trait) => ({
    id: trait.id,
    label: trait.label,
    category: trait.category,
    difficulty: trait.difficulty,
    description: trait.description,
  }));

  return {
    dateKey,
    puzzleNumber,
    secretAgentId: secretAgent.id,
    deck,
  };
}

export function computeCasefileScore(
  won: boolean,
  questionsUsed: number,
): { score: number; rankTier: SoloRankTier } {
  if (!won) {
    return { score: 0, rankTier: "UNRANKED" };
  }
  if (questionsUsed <= 1) {
    return { score: 1200, rankTier: "RADIANT" };
  }
  if (questionsUsed === 2) {
    return { score: 1000, rankTier: "RADIANT" };
  }
  if (questionsUsed === 3) {
    return { score: 750, rankTier: "IMMORTAL" };
  }
  return { score: 500, rankTier: "DIAMOND" };
}

export function buildCasefileShareText(
  puzzleNumber: number,
  won: boolean,
  asked: CasefileAttemptState["asked"],
  streak: number,
): string {
  const squares = asked
    .map((entry) => (entry.answer === "YES" ? "🟩" : "🟥"))
    .join("");
  const outcome = won ? `Solved in ${asked.length}/${CASEFILE_MAX_QUESTIONS} Qs` : "Missed";
  const badge = won ? "🎯" : "❌";
  const streakPart = streak > 0 ? ` · 🔥 ${streak}d` : "";
  return `ValoGuess Casefile #${puzzleNumber}\n${outcome} · ${squares || "⬜"} ${badge}${streakPart}\nhttps://valoguess.fun`;
}

export function toCasefilePublicView(
  puzzle: GeneratedCasefilePuzzle,
  attempt: {
    status: SoloAttemptStatus;
    score: number;
    state: CasefileAttemptState;
  },
  streak: SoloStreakStats,
  now: Date = new Date(),
): CasefilePublicView {
  const finished = attempt.status !== "IN_PROGRESS";
  const questionsUsed = attempt.state.asked.length;
  const guessesUsed = attempt.state.guesses.length;
  const { rankTier } = finished
    ? computeCasefileScore(attempt.status === "WON", questionsUsed)
    : { rankTier: "UNRANKED" as SoloRankTier };

  return {
    mode: "DAILY_CASEFILE",
    dateKey: puzzle.dateKey,
    puzzleNumber: puzzle.puzzleNumber,
    nextResetAt: getNextResetIso(now),
    status: attempt.status,
    maxQuestions: CASEFILE_MAX_QUESTIONS,
    maxGuesses: CASEFILE_MAX_GUESSES,
    questionsUsed,
    guessesUsed,
    deck: puzzle.deck,
    asked: attempt.state.asked,
    guesses: attempt.state.guesses,
    secretAgentId: finished ? puzzle.secretAgentId : null,
    score: attempt.score,
    rankTier,
    shareText: finished
      ? buildCasefileShareText(
          puzzle.puzzleNumber,
          attempt.status === "WON",
          attempt.state.asked,
          streak.currentStreak,
        )
      : null,
    streak,
  };
}
