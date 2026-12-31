"use server";

import { headers as getHeaders } from "next/headers";
import { updateTag } from "next/cache";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { db, soloEndlessRun } from "@/db";
import { attempt } from "@/lib/rateLimit";
import { logger } from "@/lib/logger";
import { AGENT_BY_ID } from "@/lib/solo/agentTraits";
import {
  ENDLESS_HEART_MILESTONE,
  ENDLESS_IMPOSTER_MAX_HEARTS,
  RECENT_IMPOSTER_WINDOW,
  RECENT_TRAIT_WINDOW,
  computeEndlessRoundPoints,
  generateEndlessImposterRound,
  parseEndlessImposterState,
  toEndlessImposterPublicView,
} from "@/lib/solo/endlessImposter";
import type {
  EndlessImposterPublicView,
  EndlessPersonalBest,
  EndlessRunStatus,
} from "@/lib/solo/types";
import {
  getActiveEndlessRun,
  getUserEndlessPersonalBest,
  startNewEndlessRun,
} from "@/services/soloEndless";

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

function invalidateEndlessCache() {
  try {
    updateTag("solo-endless-leaderboard");
  } catch {
  }
}

export async function getEndlessPersonalBestAction(): Promise<{
  success: boolean;
  data?: EndlessPersonalBest;
  error?: string;
}> {
  const currentUser = await getCurrentSessionUser();
  if (!currentUser) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    const pb = await getUserEndlessPersonalBest(currentUser.id);
    return { success: true, data: pb };
  } catch (err) {
    logger.error({ err, userId: currentUser.id }, "Failed to load endless personal best");
    return { success: false, error: "Failed to load personal best" };
  }
}

export async function getEndlessImposterAction(): Promise<{
  success: boolean;
  data?: EndlessImposterPublicView;
  error?: string;
}> {
  const currentUser = await getCurrentSessionUser();
  if (!currentUser) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    const existing = await getActiveEndlessRun(currentUser.id);
    const run = existing ?? (await startNewEndlessRun(currentUser.id));
    const personalBest = await getUserEndlessPersonalBest(currentUser.id);

    return {
      success: true,
      data: toEndlessImposterPublicView({
        runId: run.id,
        seed: run.seed,
        status: run.status as EndlessRunStatus,
        roundsCleared: run.roundsCleared,
        score: run.score,
        bestCombo: run.bestCombo,
        state: parseEndlessImposterState(run.state),
        personalBest,
      }),
    };
  } catch (err) {
    logger.error({ err, userId: currentUser.id }, "Failed to load endless imposter run");
    return { success: false, error: "Failed to load Imposter Endless" };
  }
}

export async function startNewEndlessImposterAction(): Promise<{
  success: boolean;
  data?: EndlessImposterPublicView;
  error?: string;
}> {
  const currentUser = await getCurrentSessionUser();
  if (!currentUser) {
    return { success: false, error: "Unauthorized" };
  }

  const rl = await attempt(`solo:${currentUser.id}`, {
    maxRequests: 60,
    windowSeconds: 60,
  });
  if (!rl.allowed) {
    return { success: false, error: "Too many requests. Slow down a bit." };
  }

  try {
    const run = await startNewEndlessRun(currentUser.id);
    const personalBest = await getUserEndlessPersonalBest(currentUser.id);

    return {
      success: true,
      data: toEndlessImposterPublicView({
        runId: run.id,
        seed: run.seed,
        status: "IN_PROGRESS",
        roundsCleared: 0,
        score: 0,
        bestCombo: 0,
        state: parseEndlessImposterState(run.state),
        personalBest,
      }),
    };
  } catch (err) {
    logger.error({ err, userId: currentUser.id }, "Failed to start new endless run");
    return { success: false, error: "Failed to start a new run" };
  }
}

export async function submitEndlessImposterPickAction(agentId: string): Promise<{
  success: boolean;
  correct?: boolean;
  data?: EndlessImposterPublicView;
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
    maxRequests: 60,
    windowSeconds: 60,
  });
  if (!rl.allowed) {
    return { success: false, error: "Too many requests. Slow down a bit." };
  }

  try {
    const run = await getActiveEndlessRun(currentUser.id);
    if (!run) {
      return { success: false, error: "No active run found — start a new run" };
    }

    const prevPb = await getUserEndlessPersonalBest(currentUser.id);
    const state = parseEndlessImposterState(run.state);
    const round = generateEndlessImposterRound(
      run.seed,
      state.currentRound,
      state.recentTraitIds,
      state.recentImposterIds,
    );

    if (!round.agentIds.includes(parsedAgent.data)) {
      return { success: false, error: "Agent is not in the current round" };
    }
    if (state.currentRoundWrongPicks.includes(parsedAgent.data)) {
      return { success: false, error: "You already tried that agent this round" };
    }

    const isCorrect = parsedAgent.data === round.imposterAgentId;
    let nextStatus: EndlessRunStatus = "IN_PROGRESS";
    let nextRoundsCleared = run.roundsCleared;
    let nextScore = run.score;
    let nextBestCombo = run.bestCombo;
    let nextState = { ...state };
    const now = new Date();

    if (isCorrect) {
      const firstTry = state.currentRoundWrongPicks.length === 0;
      const nextCombo = firstTry ? state.combo + 1 : 0;
      const scoringCombo = firstTry ? nextCombo : 1;
      const pointsEarned = computeEndlessRoundPoints(
        round.difficulty,
        scoringCombo,
      );

      nextRoundsCleared = run.roundsCleared + 1;
      nextScore = run.score + pointsEarned;
      nextBestCombo = Math.max(run.bestCombo, nextCombo);

      const heartRestored =
        nextRoundsCleared % ENDLESS_HEART_MILESTONE === 0 &&
        state.heartsRemaining < ENDLESS_IMPOSTER_MAX_HEARTS;
      const nextHearts = heartRestored
        ? state.heartsRemaining + 1
        : state.heartsRemaining;

      nextState = {
        currentRound: state.currentRound + 1,
        heartsRemaining: nextHearts,
        combo: nextCombo,
        currentRoundWrongPicks: [],
        recentTraitIds: [...state.recentTraitIds, round.traitId].slice(
          -RECENT_TRAIT_WINDOW,
        ),
        recentImposterIds: [
          ...state.recentImposterIds,
          round.imposterAgentId,
        ].slice(-RECENT_IMPOSTER_WINDOW),
        lastCleared: {
          roundIndex: round.roundIndex,
          agentIds: round.agentIds,
          imposterAgentId: round.imposterAgentId,
          ruleLabel: round.ruleLabel,
          ruleCategory: round.ruleCategory,
          pointsEarned,
          heartRestored,
        },
      };
    } else {
      const nextHearts = Math.max(0, state.heartsRemaining - 1);
      nextState = {
        ...state,
        heartsRemaining: nextHearts,
        combo: 0,
        currentRoundWrongPicks: [
          ...state.currentRoundWrongPicks,
          parsedAgent.data,
        ],
        lastCleared: null,
      };
      if (nextHearts === 0) {
        nextStatus = "FINISHED";
      }
    }

    await db
      .update(soloEndlessRun)
      .set({
        status: nextStatus,
        roundsCleared: nextRoundsCleared,
        score: nextScore,
        bestCombo: nextBestCombo,
        state: nextState as unknown as Record<string, unknown>,
        ...(nextStatus === "FINISHED" ? { completedAt: now } : {}),
      })
      .where(
        and(
          eq(soloEndlessRun.id, run.id),
          eq(soloEndlessRun.userId, currentUser.id),
          eq(soloEndlessRun.status, "IN_PROGRESS"),
        ),
      );

    if (nextStatus === "FINISHED" || nextScore > prevPb.bestScore) {
      invalidateEndlessCache();
    }

    const updatedPb: EndlessPersonalBest = {
      bestScore: Math.max(prevPb.bestScore, nextScore),
      bestRounds: Math.max(prevPb.bestRounds, nextRoundsCleared),
      bestCombo: Math.max(prevPb.bestCombo, nextBestCombo),
      totalRuns: prevPb.totalRuns,
    };

    return {
      success: true,
      correct: isCorrect,
      data: toEndlessImposterPublicView({
        runId: run.id,
        seed: run.seed,
        status: nextStatus,
        roundsCleared: nextRoundsCleared,
        score: nextScore,
        bestCombo: nextBestCombo,
        state: nextState,
        personalBest: updatedPb,
        isNewBest: nextStatus === "FINISHED" && nextScore > prevPb.bestScore,
      }),
    };
  } catch (err) {
    logger.error({ err, userId: currentUser.id }, "Failed to submit endless imposter pick");
    return { success: false, error: "Failed to submit pick" };
  }
}
