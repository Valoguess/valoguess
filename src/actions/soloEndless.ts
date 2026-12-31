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
import {
  ABILITY_BLITZ_HEART_MILESTONE,
  ABILITY_BLITZ_MAX_HEARTS,
  ABILITY_BLITZ_RECENT_WINDOW,
  computeAbilityBlitzPoints,
  generateAbilityBlitzRound,
  parseAbilityBlitzState,
  toAbilityBlitzPublicView,
} from "@/lib/solo/abilityBlitz";
import {
  KILL_OR_TAG_HEART_MILESTONE,
  KILL_OR_TAG_MAX_HEARTS,
  computeKillOrTagPoints,
  generateKillOrTagRound,
  parseKillOrTagState,
  toKillOrTagPublicView,
} from "@/lib/solo/killOrTag";
import {
  AVAILABLE_MINIMAP_IDS,
  MAP_CALLOUTS_HEART_MILESTONE,
  MAP_CALLOUTS_MAX_HEARTS,
  MAP_CALLOUTS_MAX_ROUND_POINTS,
  MAP_CALLOUTS_RECENT_WINDOW,
  computeMapCalloutChoicePoints,
  evaluateMapCalloutPinpoint,
  generateMapCalloutRound,
  parseMapCalloutsState,
  toMapCalloutsPublicView,
} from "@/lib/solo/mapCallouts";
import type {
  AbilityBlitzPublicView,
  EndlessImposterPublicView,
  EndlessPersonalBest,
  EndlessRunStatus,
  EndlessSoloMode,
  KillOrTagAnswer,
  KillOrTagPublicView,
  MapCalloutsPublicView,
} from "@/lib/solo/types";
import {
  getActiveEndlessRun,
  getAllUserEndlessPersonalBests,
  getUserEndlessPersonalBest,
  startNewEndlessRun,
} from "@/services/soloEndless";

const agentIdSchema = z.string().trim().toLowerCase().min(1).max(32);
const mapAnswerSchema = z.union([
  z.object({
    kind: z.literal("PINPOINT"),
    x: z.number().min(0).max(1),
    y: z.number().min(0).max(1),
  }),
  z.object({
    kind: z.literal("CHOICE"),
    calloutId: z.string().trim().min(1).max(80),
  }),
]);
const killOrTagAnswerSchema = z.enum(["DEAD", "ALIVE", "YES", "NO"]);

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

export async function getAllEndlessPersonalBestsAction(): Promise<{
  success: boolean;
  data?: Record<EndlessSoloMode, EndlessPersonalBest>;
  error?: string;
}> {
  const currentUser = await getCurrentSessionUser();
  if (!currentUser) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    const data = await getAllUserEndlessPersonalBests(currentUser.id);
    return { success: true, data };
  } catch (err) {
    logger.error({ err, userId: currentUser.id }, "Failed to load all endless personal bests");
    return { success: false, error: "Failed to load personal bests" };
  }
}

export async function getMapCalloutsAction(): Promise<{
  success: boolean;
  data?: MapCalloutsPublicView;
  error?: string;
}> {
  const currentUser = await getCurrentSessionUser();
  if (!currentUser) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    const existing = await getActiveEndlessRun(currentUser.id, "MAP_CALLOUTS");
    const run =
      existing ?? (await startNewEndlessRun(currentUser.id, "MAP_CALLOUTS"));
    const personalBest = await getUserEndlessPersonalBest(
      currentUser.id,
      "MAP_CALLOUTS",
    );

    return {
      success: true,
      data: toMapCalloutsPublicView({
        runId: run.id,
        seed: run.seed,
        status: run.status as EndlessRunStatus,
        roundsCleared: run.roundsCleared,
        score: run.score,
        bestCombo: run.bestCombo,
        state: parseMapCalloutsState(run.state),
        personalBest,
      }),
    };
  } catch (err) {
    logger.error({ err, userId: currentUser.id }, "Failed to load map callouts run");
    return { success: false, error: "Failed to load Map Callouts" };
  }
}

export async function startNewMapCalloutsAction(): Promise<{
  success: boolean;
  data?: MapCalloutsPublicView;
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
    const run = await startNewEndlessRun(currentUser.id, "MAP_CALLOUTS");
    const personalBest = await getUserEndlessPersonalBest(
      currentUser.id,
      "MAP_CALLOUTS",
    );

    return {
      success: true,
      data: toMapCalloutsPublicView({
        runId: run.id,
        seed: run.seed,
        status: "IN_PROGRESS",
        roundsCleared: 0,
        score: 0,
        bestCombo: 0,
        state: parseMapCalloutsState(run.state),
        personalBest,
      }),
    };
  } catch (err) {
    logger.error({ err, userId: currentUser.id }, "Failed to start map callouts run");
    return { success: false, error: "Failed to start a new run" };
  }
}

export async function submitMapCalloutsAnswerAction(
  answer:
    | { kind: "PINPOINT"; x: number; y: number }
    | { kind: "CHOICE"; calloutId: string },
): Promise<{
  success: boolean;
  correct?: boolean;
  data?: MapCalloutsPublicView;
  error?: string;
}> {
  const currentUser = await getCurrentSessionUser();
  if (!currentUser) {
    return { success: false, error: "Unauthorized" };
  }

  const parsed = mapAnswerSchema.safeParse(answer);
  if (!parsed.success) {
    return { success: false, error: "Invalid callout answer" };
  }

  const rl = await attempt(`solo:${currentUser.id}`, {
    maxRequests: 60,
    windowSeconds: 60,
  });
  if (!rl.allowed) {
    return { success: false, error: "Too many requests. Slow down a bit." };
  }

  try {
    const run = await getActiveEndlessRun(currentUser.id, "MAP_CALLOUTS");
    if (!run) {
      return { success: false, error: "No active run found — start a new run" };
    }

    const prevPb = await getUserEndlessPersonalBest(
      currentUser.id,
      "MAP_CALLOUTS",
    );
    const state = parseMapCalloutsState(run.state);
    const round = generateMapCalloutRound(
      run.seed,
      state.currentRound,
      state.recentCalloutIds,
    );

    if (parsed.data.kind !== round.style) {
      return { success: false, error: "Answer style does not match current round" };
    }

    const nextComboIfHit = state.combo + 1;
    let isCorrect = false;
    let pointsEarned = 0;
    let distance: number | null = null;
    let metersOff = 0;
    let threshold = round.target.radius;
    let guessX = round.target.x;
    let guessY = round.target.y;

    if (parsed.data.kind === "PINPOINT") {
      guessX = parsed.data.x;
      guessY = parsed.data.y;
      const evaluated = evaluateMapCalloutPinpoint(
        round.target,
        parsed.data.x,
        parsed.data.y,
        round.difficulty,
        nextComboIfHit,
      );
      isCorrect = evaluated.hit;
      pointsEarned = evaluated.points;
      distance = evaluated.distance;
      metersOff = evaluated.metersOff;
      threshold = evaluated.threshold;
    } else {
      isCorrect = parsed.data.calloutId === round.target.id;
      pointsEarned = isCorrect
        ? computeMapCalloutChoicePoints(round.difficulty, nextComboIfHit)
        : 0;
    }

    let nextStatus: EndlessRunStatus = "IN_PROGRESS";
    let nextRoundsCleared = run.roundsCleared;
    const nextScore = run.score + pointsEarned;
    let nextBestCombo = run.bestCombo;
    const nextRecentCalloutIds = [
      ...state.recentCalloutIds,
      round.target.id,
    ].slice(-MAP_CALLOUTS_RECENT_WINDOW);
    const now = new Date();
    let heartRestored = false;
    let nextHearts = state.heartsRemaining;
    let nextCombo = state.combo;
    let nextLastCleared = state.lastCleared;

    if (isCorrect) {
      nextRoundsCleared = run.roundsCleared + 1;
      nextBestCombo = Math.max(run.bestCombo, nextComboIfHit);
      nextCombo = nextComboIfHit;
      heartRestored =
        nextRoundsCleared % MAP_CALLOUTS_HEART_MILESTONE === 0 &&
        state.heartsRemaining < MAP_CALLOUTS_MAX_HEARTS;
      nextHearts = heartRestored
        ? state.heartsRemaining + 1
        : state.heartsRemaining;
      nextLastCleared = {
        roundIndex: round.roundIndex,
        mapName: round.target.mapName,
        calloutName: round.target.name,
        zone: round.target.zone,
        pointsEarned,
        distance,
        heartRestored,
      };
    } else {
      nextHearts = Math.max(0, state.heartsRemaining - 1);
      nextCombo = 0;
      nextLastCleared = null;
      if (nextHearts === 0) {
        nextStatus = "FINISHED";
      }
    }

    const nextLastGuess = {
      roundIndex: round.roundIndex,
      mapId: round.target.mapId,
      mapName: round.target.mapName,
      minimapPath: round.target.minimapPath,
      hasAssetPlaceholder: !AVAILABLE_MINIMAP_IDS.has(round.target.mapId),
      calloutName: round.target.name,
      zone: round.target.zone,
      guessX,
      guessY,
      targetX: round.target.x,
      targetY: round.target.y,
      distance: distance ?? 0,
      metersOff,
      threshold,
      pointsEarned,
      maxPoints: MAP_CALLOUTS_MAX_ROUND_POINTS,
      hit: isCorrect,
      heartRestored,
    };

    const nextState = {
      currentRound: state.currentRound + 1,
      heartsRemaining: nextHearts,
      combo: nextCombo,
      recentCalloutIds: nextRecentCalloutIds,
      lastCleared: nextLastCleared,
      lastGuess: nextLastGuess,
    };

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
      data: toMapCalloutsPublicView({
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
    logger.error({ err, userId: currentUser.id }, "Failed to submit map callout answer");
    return { success: false, error: "Failed to submit answer" };
  }
}

export async function getAbilityBlitzAction(): Promise<{
  success: boolean;
  data?: AbilityBlitzPublicView;
  error?: string;
}> {
  const currentUser = await getCurrentSessionUser();
  if (!currentUser) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    const existing = await getActiveEndlessRun(currentUser.id, "ABILITY_BLITZ");
    const run =
      existing ?? (await startNewEndlessRun(currentUser.id, "ABILITY_BLITZ"));
    const personalBest = await getUserEndlessPersonalBest(
      currentUser.id,
      "ABILITY_BLITZ",
    );

    return {
      success: true,
      data: toAbilityBlitzPublicView({
        runId: run.id,
        seed: run.seed,
        status: run.status as EndlessRunStatus,
        roundsCleared: run.roundsCleared,
        score: run.score,
        bestCombo: run.bestCombo,
        state: parseAbilityBlitzState(run.state),
        personalBest,
      }),
    };
  } catch (err) {
    logger.error({ err, userId: currentUser.id }, "Failed to load ability blitz run");
    return { success: false, error: "Failed to load Ability Blitz" };
  }
}

export async function startNewAbilityBlitzAction(): Promise<{
  success: boolean;
  data?: AbilityBlitzPublicView;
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
    const run = await startNewEndlessRun(currentUser.id, "ABILITY_BLITZ");
    const personalBest = await getUserEndlessPersonalBest(
      currentUser.id,
      "ABILITY_BLITZ",
    );

    return {
      success: true,
      data: toAbilityBlitzPublicView({
        runId: run.id,
        seed: run.seed,
        status: "IN_PROGRESS",
        roundsCleared: 0,
        score: 0,
        bestCombo: 0,
        state: parseAbilityBlitzState(run.state),
        personalBest,
      }),
    };
  } catch (err) {
    logger.error({ err, userId: currentUser.id }, "Failed to start ability blitz run");
    return { success: false, error: "Failed to start a new run" };
  }
}

export async function submitAbilityBlitzPickAction(agentId: string): Promise<{
  success: boolean;
  correct?: boolean;
  data?: AbilityBlitzPublicView;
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
    const run = await getActiveEndlessRun(currentUser.id, "ABILITY_BLITZ");
    if (!run) {
      return { success: false, error: "No active run found — start a new run" };
    }

    const prevPb = await getUserEndlessPersonalBest(
      currentUser.id,
      "ABILITY_BLITZ",
    );
    const state = parseAbilityBlitzState(run.state);
    const round = generateAbilityBlitzRound(
      run.seed,
      state.currentRound,
      state.recentAbilityIds,
    );

    if (!round.options.includes(parsedAgent.data)) {
      return { success: false, error: "Agent is not in the current round" };
    }

    const isCorrect = parsedAgent.data === round.target.agentId;
    let nextStatus: EndlessRunStatus = "IN_PROGRESS";
    let nextRoundsCleared = run.roundsCleared;
    let nextScore = run.score;
    let nextBestCombo = run.bestCombo;
    let nextState = { ...state };
    const now = new Date();

    if (isCorrect) {
      const nextCombo = state.combo + 1;
      const pointsEarned = computeAbilityBlitzPoints(round.difficulty, nextCombo);
      nextRoundsCleared = run.roundsCleared + 1;
      nextScore = run.score + pointsEarned;
      nextBestCombo = Math.max(run.bestCombo, nextCombo);
      const heartRestored =
        nextRoundsCleared % ABILITY_BLITZ_HEART_MILESTONE === 0 &&
        state.heartsRemaining < ABILITY_BLITZ_MAX_HEARTS;

      nextState = {
        currentRound: state.currentRound + 1,
        heartsRemaining: heartRestored
          ? state.heartsRemaining + 1
          : state.heartsRemaining,
        combo: nextCombo,
        recentAbilityIds: [...state.recentAbilityIds, round.target.id].slice(
          -ABILITY_BLITZ_RECENT_WINDOW,
        ),
        lastCleared: {
          roundIndex: round.roundIndex,
          abilityId: round.target.id,
          abilityName: round.target.name,
          slot: round.target.slot,
          agentId: round.target.agentId,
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
      data: toAbilityBlitzPublicView({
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
    logger.error({ err, userId: currentUser.id }, "Failed to submit ability blitz pick");
    return { success: false, error: "Failed to submit pick" };
  }
}

export async function getKillOrTagAction(): Promise<{
  success: boolean;
  data?: KillOrTagPublicView;
  error?: string;
}> {
  const currentUser = await getCurrentSessionUser();
  if (!currentUser) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    const existing = await getActiveEndlessRun(currentUser.id, "KILL_OR_TAG");
    const run =
      existing ?? (await startNewEndlessRun(currentUser.id, "KILL_OR_TAG"));
    const personalBest = await getUserEndlessPersonalBest(
      currentUser.id,
      "KILL_OR_TAG",
    );

    return {
      success: true,
      data: toKillOrTagPublicView({
        runId: run.id,
        seed: run.seed,
        status: run.status as EndlessRunStatus,
        roundsCleared: run.roundsCleared,
        score: run.score,
        bestCombo: run.bestCombo,
        state: parseKillOrTagState(run.state),
        personalBest,
      }),
    };
  } catch (err) {
    logger.error({ err, userId: currentUser.id }, "Failed to load kill or tag run");
    return { success: false, error: "Failed to load Kill or Tag?" };
  }
}

export async function startNewKillOrTagAction(): Promise<{
  success: boolean;
  data?: KillOrTagPublicView;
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
    const run = await startNewEndlessRun(currentUser.id, "KILL_OR_TAG");
    const personalBest = await getUserEndlessPersonalBest(
      currentUser.id,
      "KILL_OR_TAG",
    );

    return {
      success: true,
      data: toKillOrTagPublicView({
        runId: run.id,
        seed: run.seed,
        status: "IN_PROGRESS",
        roundsCleared: 0,
        score: 0,
        bestCombo: 0,
        state: parseKillOrTagState(run.state),
        personalBest,
      }),
    };
  } catch (err) {
    logger.error({ err, userId: currentUser.id }, "Failed to start kill or tag run");
    return { success: false, error: "Failed to start a new run" };
  }
}

export async function submitKillOrTagAnswerAction(
  answer: KillOrTagAnswer,
): Promise<{
  success: boolean;
  correct?: boolean;
  data?: KillOrTagPublicView;
  error?: string;
}> {
  const currentUser = await getCurrentSessionUser();
  if (!currentUser) {
    return { success: false, error: "Unauthorized" };
  }

  const parsed = killOrTagAnswerSchema.safeParse(answer);
  if (!parsed.success) {
    return { success: false, error: "Invalid answer" };
  }

  const rl = await attempt(`solo:${currentUser.id}`, {
    maxRequests: 60,
    windowSeconds: 60,
  });
  if (!rl.allowed) {
    return { success: false, error: "Too many requests. Slow down a bit." };
  }

  try {
    const run = await getActiveEndlessRun(currentUser.id, "KILL_OR_TAG");
    if (!run) {
      return { success: false, error: "No active run found — start a new run" };
    }

    const prevPb = await getUserEndlessPersonalBest(
      currentUser.id,
      "KILL_OR_TAG",
    );
    const state = parseKillOrTagState(run.state);
    const round = generateKillOrTagRound(run.seed, state.currentRound);

    if (!round.answerChoices.includes(parsed.data)) {
      return { success: false, error: "Answer choice does not match this scenario" };
    }

    const isCorrect = parsed.data === round.correctAnswer;
    let nextStatus: EndlessRunStatus = "IN_PROGRESS";
    let nextRoundsCleared = run.roundsCleared;
    let nextScore = run.score;
    let nextBestCombo = run.bestCombo;
    let nextHearts = state.heartsRemaining;
    let nextCombo = state.combo;
    let nextLastCleared = state.lastCleared;
    let heartRestored = false;
    let pointsEarned = 0;
    const now = new Date();

    if (isCorrect) {
      nextCombo = state.combo + 1;
      pointsEarned = computeKillOrTagPoints(round.difficulty, nextCombo);
      nextRoundsCleared = run.roundsCleared + 1;
      nextScore = run.score + pointsEarned;
      nextBestCombo = Math.max(run.bestCombo, nextCombo);
      heartRestored =
        nextRoundsCleared % KILL_OR_TAG_HEART_MILESTONE === 0 &&
        state.heartsRemaining < KILL_OR_TAG_MAX_HEARTS;
      nextHearts = heartRestored
        ? state.heartsRemaining + 1
        : state.heartsRemaining;
      nextLastCleared = {
        roundIndex: round.roundIndex,
        kind: round.kind,
        prompt: round.prompt,
        correctAnswer: round.correctAnswer,
        explanation: round.explanation,
        pointsEarned,
        heartRestored,
      };
    } else {
      nextHearts = Math.max(0, state.heartsRemaining - 1);
      nextCombo = 0;
      nextLastCleared = null;
      if (nextHearts === 0) {
        nextStatus = "FINISHED";
      }
    }

    const nextState = {
      currentRound: state.currentRound + 1,
      heartsRemaining: nextHearts,
      combo: nextCombo,
      lastCleared: nextLastCleared,
      lastOutcome: {
        roundIndex: round.roundIndex,
        kind: round.kind,
        prompt: round.prompt,
        userAnswer: parsed.data,
        correctAnswer: round.correctAnswer,
        explanation: round.explanation,
        pointsEarned: isCorrect ? pointsEarned : 0,
        correct: isCorrect,
        heartRestored,
      },
    };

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
      data: toKillOrTagPublicView({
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
    logger.error({ err, userId: currentUser.id }, "Failed to submit kill or tag answer");
    return { success: false, error: "Failed to submit answer" };
  }
}
