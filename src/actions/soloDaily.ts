"use server";

import { headers as getHeaders } from "next/headers";
import { updateTag } from "next/cache";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import ENV from "@/env";
import { auth } from "@/lib/auth";
import { db, soloDailyAttempt } from "@/db";
import { attempt } from "@/lib/rateLimit";
import { logger } from "@/lib/logger";
import { AGENT_BY_ID, evaluateSoloTrait } from "@/lib/solo/agentTraits";
import { computeSoloActiveDeltaSec } from "@/lib/stats/userStats";
import {
  CASEFILE_MAX_GUESSES,
  CASEFILE_MAX_QUESTIONS,
  computeCasefileScore,
  generateDailyCasefile,
  parseCasefileState,
  toCasefilePublicView,
} from "@/lib/solo/casefile";
import {
  IMPOSTER_TOTAL_ROUNDS,
  computeImposterScore,
  generateDailyImposter,
  parseImposterState,
  toImposterPublicView,
} from "@/lib/solo/imposter";
import {
  getNextResetIso,
  getPuzzleNumber,
  getUtcDateKey,
} from "@/lib/solo/prng";
import type {
  CasefilePublicView,
  ImposterPublicView,
  SoloAttemptStatus,
  SoloDailyHub,
} from "@/lib/solo/types";
import {
  getDailyCommunityStats,
  getExistingDailyAttempt,
  getOrCreateDailyAttempt,
  getUserSoloStreakStats,
} from "@/services/soloDaily";

const questionIdSchema = z.string().trim().min(1).max(64);
const agentIdSchema = z.string().trim().toLowerCase().min(1).max(32);

async function getCurrentSessionUser(): Promise<{
  id: string;
  isAnonymous: boolean;
} | null> {
  const headers = await getHeaders();
  const session = await auth.api.getSession({ headers });
  if (!session?.user?.id) return null;
  return {
    id: session.user.id,
    isAnonymous: Boolean(session.user.isAnonymous),
  };
}

function invalidateSoloCaches() {
  try {
    updateTag("solo-daily-leaderboard");
    updateTag("solo-daily-stats");
  } catch {
  }
}

export async function getDailySoloHubAction(): Promise<{
  success: boolean;
  data?: SoloDailyHub;
  error?: string;
}> {
  const currentUser = await getCurrentSessionUser();
  if (!currentUser) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    const now = new Date();
    const dateKey = getUtcDateKey(now);
    const puzzleNumber = getPuzzleNumber(dateKey);

    const [
      casefileAttempt,
      imposterAttempt,
      casefileStreak,
      imposterStreak,
      casefileCommunity,
      imposterCommunity,
    ] = await Promise.all([
      getExistingDailyAttempt(currentUser.id, "DAILY_CASEFILE", dateKey),
      getExistingDailyAttempt(currentUser.id, "DAILY_IMPOSTER", dateKey),
      getUserSoloStreakStats(currentUser.id, "DAILY_CASEFILE", dateKey),
      getUserSoloStreakStats(currentUser.id, "DAILY_IMPOSTER", dateKey),
      getDailyCommunityStats("DAILY_CASEFILE", dateKey),
      getDailyCommunityStats("DAILY_IMPOSTER", dateKey),
    ]);

    const cfStatus = (casefileAttempt?.status ?? "IN_PROGRESS") as SoloAttemptStatus;
    const cfState = parseCasefileState(casefileAttempt?.state);
    const cfRank =
      cfStatus === "IN_PROGRESS"
        ? "UNRANKED"
        : computeCasefileScore(cfStatus === "WON", cfState.asked.length).rankTier;

    const impStatus = (imposterAttempt?.status ?? "IN_PROGRESS") as SoloAttemptStatus;
    const impState = parseImposterState(imposterAttempt?.state);
    const impRank =
      impStatus === "IN_PROGRESS"
        ? "UNRANKED"
        : computeImposterScore(
            impState.clearedRounds.length,
            impState.heartsRemaining,
            impStatus === "WON",
          ).rankTier;

    return {
      success: true,
      data: {
        dateKey,
        nextResetAt: getNextResetIso(now),
        isAnonymous: currentUser.isAnonymous,
        casefile: {
          mode: "DAILY_CASEFILE",
          dateKey,
          puzzleNumber,
          status: cfStatus,
          score: casefileAttempt?.score ?? 0,
          rankTier: cfRank,
          streak: casefileStreak,
          community: casefileCommunity,
        },
        imposter: {
          mode: "DAILY_IMPOSTER",
          dateKey,
          puzzleNumber,
          status: impStatus,
          score: imposterAttempt?.score ?? 0,
          rankTier: impRank,
          streak: imposterStreak,
          community: imposterCommunity,
        },
      },
    };
  } catch (err) {
    logger.error({ err, userId: currentUser.id }, "Failed to load solo daily hub");
    return { success: false, error: "Failed to load daily challenges" };
  }
}

export async function getDailyCasefileAction(): Promise<{
  success: boolean;
  data?: CasefilePublicView;
  error?: string;
}> {
  const currentUser = await getCurrentSessionUser();
  if (!currentUser) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    const now = new Date();
    const dateKey = getUtcDateKey(now);
    const puzzle = generateDailyCasefile(dateKey, ENV.BETTER_AUTH_SECRET);
    const [row, streak] = await Promise.all([
      getOrCreateDailyAttempt(currentUser.id, "DAILY_CASEFILE", dateKey),
      getUserSoloStreakStats(currentUser.id, "DAILY_CASEFILE", dateKey),
    ]);

    return {
      success: true,
      data: toCasefilePublicView(
        puzzle,
        {
          status: row.status as SoloAttemptStatus,
          score: row.score,
          state: parseCasefileState(row.state),
        },
        streak,
        now,
      ),
    };
  } catch (err) {
    logger.error({ err, userId: currentUser.id }, "Failed to load daily casefile");
    return { success: false, error: "Failed to load Daily Casefile" };
  }
}

export async function askCasefileQuestionAction(questionId: string): Promise<{
  success: boolean;
  data?: CasefilePublicView;
  error?: string;
}> {
  const currentUser = await getCurrentSessionUser();
  if (!currentUser) {
    return { success: false, error: "Unauthorized" };
  }

  const parsedQuestion = questionIdSchema.safeParse(questionId);
  if (!parsedQuestion.success) {
    return { success: false, error: "Invalid question ID" };
  }

  const rl = await attempt(`solo:${currentUser.id}`, {
    maxRequests: 30,
    windowSeconds: 60,
  });
  if (!rl.allowed) {
    return { success: false, error: "Too many requests. Slow down a bit." };
  }

  try {
    const now = new Date();
    const dateKey = getUtcDateKey(now);
    const puzzle = generateDailyCasefile(dateKey, ENV.BETTER_AUTH_SECRET);
    const question = puzzle.deck.find((q) => q.id === parsedQuestion.data);
    if (!question) {
      return { success: false, error: "Question is not in today's deck" };
    }

    const ensured = await getOrCreateDailyAttempt(
      currentUser.id,
      "DAILY_CASEFILE",
      dateKey,
    );

    const txResult = await db.transaction(async (tx) => {
      const [row] = await tx
        .select()
        .from(soloDailyAttempt)
        .where(
          and(
            eq(soloDailyAttempt.id, ensured.id),
            eq(soloDailyAttempt.userId, currentUser.id),
          ),
        )
        .for("update")
        .limit(1);

      if (!row) {
        return { error: "Attempt not found" as const };
      }
      if (row.status !== "IN_PROGRESS") {
        return { error: "Today's Casefile is already finished" as const };
      }

      const state = parseCasefileState(row.state);
      if (state.asked.length >= CASEFILE_MAX_QUESTIONS) {
        return { error: "No questions left — submit your guess" as const };
      }
      if (state.asked.some((entry) => entry.questionId === question.id)) {
        return { error: "You already asked that question" as const };
      }

      const answer = evaluateSoloTrait(question.id, puzzle.secretAgentId)
        ? "YES"
        : "NO";
      const nextState = {
        asked: [
          ...state.asked,
          { questionId: question.id, label: question.label, answer },
        ],
        guesses: state.guesses,
      } satisfies typeof state;

      await tx
        .update(soloDailyAttempt)
        .set({
          attemptsUsed: nextState.asked.length,
          activeSeconds:
            row.activeSeconds + computeSoloActiveDeltaSec(row.updatedAt, now),
          state: nextState as unknown as Record<string, unknown>,
        })
        .where(eq(soloDailyAttempt.id, row.id));

      return { nextState };
    });

    if ("error" in txResult) {
      return { success: false, error: txResult.error };
    }

    const streak = await getUserSoloStreakStats(
      currentUser.id,
      "DAILY_CASEFILE",
      dateKey,
    );

    return {
      success: true,
      data: toCasefilePublicView(
        puzzle,
        {
          status: "IN_PROGRESS",
          score: 0,
          state: txResult.nextState,
        },
        streak,
        now,
      ),
    };
  } catch (err) {
    logger.error({ err, userId: currentUser.id }, "Failed to ask casefile question");
    return { success: false, error: "Failed to submit question" };
  }
}

export async function submitCasefileGuessAction(agentId: string): Promise<{
  success: boolean;
  data?: CasefilePublicView;
  error?: string;
}> {
  const currentUser = await getCurrentSessionUser();
  if (!currentUser) {
    return { success: false, error: "Unauthorized" };
  }

  const parsedAgent = agentIdSchema.safeParse(agentId);
  if (!parsedAgent.success || !AGENT_BY_ID.has(parsedAgent.data)) {
    return { success: false, error: "Invalid agent selection" };
  }

  const rl = await attempt(`solo:${currentUser.id}`, {
    maxRequests: 30,
    windowSeconds: 60,
  });
  if (!rl.allowed) {
    return { success: false, error: "Too many requests. Slow down a bit." };
  }

  try {
    const now = new Date();
    const dateKey = getUtcDateKey(now);
    const puzzle = generateDailyCasefile(dateKey, ENV.BETTER_AUTH_SECRET);
    const ensured = await getOrCreateDailyAttempt(
      currentUser.id,
      "DAILY_CASEFILE",
      dateKey,
    );

    const txResult = await db.transaction(async (tx) => {
      const [row] = await tx
        .select()
        .from(soloDailyAttempt)
        .where(
          and(
            eq(soloDailyAttempt.id, ensured.id),
            eq(soloDailyAttempt.userId, currentUser.id),
          ),
        )
        .for("update")
        .limit(1);

      if (!row) {
        return { error: "Attempt not found" as const };
      }
      if (row.status !== "IN_PROGRESS") {
        return { error: "Today's Casefile is already finished" as const };
      }

      const state = parseCasefileState(row.state);
      if (state.guesses.length >= CASEFILE_MAX_GUESSES) {
        return { error: "No guesses remaining today" as const };
      }

      const nextState = {
        asked: state.asked,
        guesses: [...state.guesses, parsedAgent.data],
      };
      const won = parsedAgent.data === puzzle.secretAgentId;
      const nextStatus: SoloAttemptStatus = won ? "WON" : "LOST";
      const { score } = computeCasefileScore(won, state.asked.length);

      await tx
        .update(soloDailyAttempt)
        .set({
          status: nextStatus,
          score,
          attemptsUsed: state.asked.length,
          activeSeconds:
            row.activeSeconds + computeSoloActiveDeltaSec(row.updatedAt, now),
          state: nextState as unknown as Record<string, unknown>,
          completedAt: now,
        })
        .where(eq(soloDailyAttempt.id, row.id));

      return { nextStatus, score, nextState };
    });

    if ("error" in txResult) {
      return { success: false, error: txResult.error };
    }

    invalidateSoloCaches();

    const streak = await getUserSoloStreakStats(
      currentUser.id,
      "DAILY_CASEFILE",
      dateKey,
    );

    return {
      success: true,
      data: toCasefilePublicView(
        puzzle,
        {
          status: txResult.nextStatus,
          score: txResult.score,
          state: txResult.nextState,
        },
        streak,
        now,
      ),
    };
  } catch (err) {
    logger.error({ err, userId: currentUser.id }, "Failed to submit casefile guess");
    return { success: false, error: "Failed to submit guess" };
  }
}

export async function getDailyImposterAction(): Promise<{
  success: boolean;
  data?: ImposterPublicView;
  error?: string;
}> {
  const currentUser = await getCurrentSessionUser();
  if (!currentUser) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    const now = new Date();
    const dateKey = getUtcDateKey(now);
    const puzzle = generateDailyImposter(dateKey, ENV.BETTER_AUTH_SECRET);
    const [row, streak] = await Promise.all([
      getOrCreateDailyAttempt(currentUser.id, "DAILY_IMPOSTER", dateKey),
      getUserSoloStreakStats(currentUser.id, "DAILY_IMPOSTER", dateKey),
    ]);

    return {
      success: true,
      data: toImposterPublicView(
        puzzle,
        {
          status: row.status as SoloAttemptStatus,
          score: row.score,
          state: parseImposterState(row.state),
        },
        streak,
        now,
      ),
    };
  } catch (err) {
    logger.error({ err, userId: currentUser.id }, "Failed to load daily imposter");
    return { success: false, error: "Failed to load Daily Imposter" };
  }
}

export async function submitImposterPickAction(agentId: string): Promise<{
  success: boolean;
  correct?: boolean;
  data?: ImposterPublicView;
  error?: string;
}> {
  const currentUser = await getCurrentSessionUser();
  if (!currentUser) {
    return { success: false, error: "Unauthorized" };
  }

  const parsedAgent = agentIdSchema.safeParse(agentId);
  if (!parsedAgent.success || !AGENT_BY_ID.has(parsedAgent.data)) {
    return { success: false, error: "Invalid agent selection" };
  }

  const rl = await attempt(`solo:${currentUser.id}`, {
    maxRequests: 30,
    windowSeconds: 60,
  });
  if (!rl.allowed) {
    return { success: false, error: "Too many requests. Slow down a bit." };
  }

  try {
    const now = new Date();
    const dateKey = getUtcDateKey(now);
    const puzzle = generateDailyImposter(dateKey, ENV.BETTER_AUTH_SECRET);
    const ensured = await getOrCreateDailyAttempt(
      currentUser.id,
      "DAILY_IMPOSTER",
      dateKey,
    );

    const txResult = await db.transaction(async (tx) => {
      const [row] = await tx
        .select()
        .from(soloDailyAttempt)
        .where(
          and(
            eq(soloDailyAttempt.id, ensured.id),
            eq(soloDailyAttempt.userId, currentUser.id),
          ),
        )
        .for("update")
        .limit(1);

      if (!row) {
        return { error: "Attempt not found" as const };
      }
      if (row.status !== "IN_PROGRESS") {
        return {
          error: "Today's Imposter sprint is already finished" as const,
        };
      }

      const state = parseImposterState(row.state);
      const round = puzzle.rounds[state.currentRound];
      if (!round) {
        return { error: "No active round remaining" as const };
      }
      if (!round.agentIds.includes(parsedAgent.data)) {
        return { error: "Agent is not in the current round" as const };
      }

      const roundKey = String(round.roundIndex);
      const existingWrong = state.roundPicks[roundKey] ?? [];
      if (existingWrong.includes(parsedAgent.data)) {
        return { error: "You already tried that agent this round" as const };
      }

      const isCorrect = parsedAgent.data === round.imposterAgentId;
      let nextStatus: SoloAttemptStatus = "IN_PROGRESS";
      let nextCurrentRound = state.currentRound;
      let nextHearts = state.heartsRemaining;
      const nextCleared = [...state.clearedRounds];
      const nextRoundPicks = { ...state.roundPicks };

      if (isCorrect) {
        if (!nextCleared.includes(round.roundIndex)) {
          nextCleared.push(round.roundIndex);
        }
        if (nextCleared.length >= IMPOSTER_TOTAL_ROUNDS) {
          nextStatus = "WON";
          nextCurrentRound = IMPOSTER_TOTAL_ROUNDS - 1;
        } else {
          nextCurrentRound = state.currentRound + 1;
        }
      } else {
        nextRoundPicks[roundKey] = [...existingWrong, parsedAgent.data];
        nextHearts = Math.max(0, state.heartsRemaining - 1);
        if (nextHearts === 0) {
          nextStatus = "LOST";
        }
      }

      const nextState = {
        currentRound: nextCurrentRound,
        heartsRemaining: nextHearts,
        roundPicks: nextRoundPicks,
        clearedRounds: nextCleared,
      };

      const { score } = computeImposterScore(
        nextCleared.length,
        nextHearts,
        nextStatus === "WON",
      );
      const totalWrong = Object.values(nextRoundPicks).reduce(
        (sum, list) => sum + list.length,
        0,
      );
      const attemptsUsed = nextCleared.length + totalWrong;

      await tx
        .update(soloDailyAttempt)
        .set({
          status: nextStatus,
          score,
          attemptsUsed,
          activeSeconds:
            row.activeSeconds + computeSoloActiveDeltaSec(row.updatedAt, now),
          state: nextState as unknown as Record<string, unknown>,
          ...(nextStatus !== "IN_PROGRESS" ? { completedAt: now } : {}),
        })
        .where(eq(soloDailyAttempt.id, row.id));

      return { isCorrect, nextStatus, score, nextState };
    });

    if ("error" in txResult) {
      return { success: false, error: txResult.error };
    }

    if (txResult.nextStatus !== "IN_PROGRESS") {
      invalidateSoloCaches();
    }

    const streak = await getUserSoloStreakStats(
      currentUser.id,
      "DAILY_IMPOSTER",
      dateKey,
    );

    return {
      success: true,
      correct: txResult.isCorrect,
      data: toImposterPublicView(
        puzzle,
        {
          status: txResult.nextStatus,
          score: txResult.score,
          state: txResult.nextState,
        },
        streak,
        now,
      ),
    };
  } catch (err) {
    logger.error({ err, userId: currentUser.id }, "Failed to submit imposter pick");
    return { success: false, error: "Failed to submit pick" };
  }
}
