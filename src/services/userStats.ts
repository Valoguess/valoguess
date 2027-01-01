import { and, count, desc, eq, inArray, ne, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import {
  db,
  game,
  gameAward,
  gamePlayer,
  soloDailyAttempt,
  soloEndlessRun,
  user,
} from "@/db";
import { getUtcDateKey } from "@/lib/solo/prng";
import {
  LEGACY_SOLO_DURATION_CAP_SEC,
  MULTIPLAYER_DURATION_CAP_SEC,
  type AdminUserStatsSummary,
  type ModeStatEntry,
  type UserCareerStats,
  type UserRivalStat,
  type UserStatsModeCategory,
  type UserStatsModeKey,
  pickFavoriteMode,
} from "@/lib/stats/userStats";
import { getUserSoloStreakStats } from "@/services/soloDaily";

const ALL_MODES: Array<{ key: UserStatsModeKey; category: UserStatsModeCategory }> = [
  { key: "GUESS_AGENT", category: "multiplayer" },
  { key: "THIRD_WHEEL", category: "multiplayer" },
  { key: "CALLOUTS", category: "multiplayer" },
  { key: "MAP_CALLOUTS", category: "endless" },
  { key: "ABILITY_BLITZ", category: "endless" },
  { key: "KILL_OR_TAG", category: "endless" },
  { key: "IMPOSTER_ENDLESS", category: "endless" },
  { key: "DAILY_CASEFILE", category: "daily" },
  { key: "DAILY_IMPOSTER", category: "daily" },
];

const VALID_MODE_KEYS = new Set<string>(ALL_MODES.map((m) => m.key));

function toIsoOrNull(value: unknown): string | null {
  if (!value) return null;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value.toISOString();
  if (typeof value === "string") {
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? null : d.toISOString();
  }
  return null;
}

function createEmptyModeEntry(
  mode: UserStatsModeKey,
  category: UserStatsModeCategory,
): ModeStatEntry {
  return {
    mode,
    category,
    sessions: 0,
    playtimeSec: 0,
    wins: 0,
    losses: 0,
    draws: 0,
    winRatePct: 0,
    bestScore: 0,
    bestRounds: 0,
    bestCombo: 0,
    totalRoundsCleared: 0,
    avgAttemptsUsed: null,
    currentStreak: 0,
    bestStreak: 0,
    lastPlayedAt: null,
  };
}

export async function getUserCareerStats(
  userId: string,
): Promise<UserCareerStats | null> {
  const [userRow] = await db
    .select({
      id: user.id,
      createdAt: user.createdAt,
      isAnonymous: user.isAnonymous,
    })
    .from(user)
    .where(eq(user.id, userId))
    .limit(1);

  if (!userRow) {
    return null;
  }

  const todayDateKey = getUtcDateKey();
  const opponent = alias(gamePlayer, "opponent");

  const mpDurationExpr = sql<number>`
    CASE
      WHEN ${game.startedAt} IS NOT NULL AND ${game.endedAt} IS NOT NULL
      THEN LEAST(GREATEST(EXTRACT(EPOCH FROM (${game.endedAt} - ${game.startedAt})), 0), ${MULTIPLAYER_DURATION_CAP_SEC})
      ELSE 0
    END
  `;

  const endlessDurationExpr = sql<number>`
    CASE
      WHEN ${soloEndlessRun.activeSeconds} > 0
      THEN ${soloEndlessRun.activeSeconds}
      ELSE LEAST(GREATEST(EXTRACT(EPOCH FROM (COALESCE(${soloEndlessRun.completedAt}, ${soloEndlessRun.updatedAt}) - ${soloEndlessRun.startedAt})), 0), ${LEGACY_SOLO_DURATION_CAP_SEC})
    END
  `;

  const dailyDurationExpr = sql<number>`
    CASE
      WHEN ${soloDailyAttempt.activeSeconds} > 0
      THEN ${soloDailyAttempt.activeSeconds}
      ELSE LEAST(GREATEST(EXTRACT(EPOCH FROM (COALESCE(${soloDailyAttempt.completedAt}, ${soloDailyAttempt.updatedAt}) - ${soloDailyAttempt.startedAt})), 0), ${LEGACY_SOLO_DURATION_CAP_SEC})
    END
  `;

  const [
    multiplayerRows,
    endlessRows,
    dailyRows,
    casefileStreak,
    imposterStreak,
    awardsRows,
    rivalRows,
  ] = await Promise.all([
    db
      .select({
        mode: game.mode,
        sessions: count(),
        wins: sql<number>`COUNT(*) FILTER (WHERE ${gamePlayer.outcome} = 'WIN')`,
        losses: sql<number>`COUNT(*) FILTER (WHERE ${gamePlayer.outcome} = 'LOSS')`,
        draws: sql<number>`COUNT(*) FILTER (WHERE ${gamePlayer.outcome} = 'DRAW')`,
        playtimeSec: sql<number>`COALESCE(SUM(${mpDurationExpr}), 0)`,
        longestMatchSec: sql<number>`COALESCE(MAX(${mpDurationExpr}), 0)`,
        lastPlayedAt: sql<string | null>`MAX(COALESCE(${game.endedAt}, ${gamePlayer.createdAt}))`,
      })
      .from(gamePlayer)
      .innerJoin(game, eq(gamePlayer.gameId, game.id))
      .where(eq(gamePlayer.userId, userId))
      .groupBy(game.mode),

    db
      .select({
        mode: soloEndlessRun.mode,
        sessions: count(),
        playtimeSec: sql<number>`COALESCE(SUM(${endlessDurationExpr}), 0)`,
        bestScore: sql<number>`COALESCE(MAX(${soloEndlessRun.score}), 0)`,
        bestRounds: sql<number>`COALESCE(MAX(${soloEndlessRun.roundsCleared}), 0)`,
        bestCombo: sql<number>`COALESCE(MAX(${soloEndlessRun.bestCombo}), 0)`,
        totalRoundsCleared: sql<number>`COALESCE(SUM(${soloEndlessRun.roundsCleared}), 0)`,
        lastPlayedAt: sql<string | null>`MAX(COALESCE(${soloEndlessRun.completedAt}, ${soloEndlessRun.updatedAt}))`,
      })
      .from(soloEndlessRun)
      .where(eq(soloEndlessRun.userId, userId))
      .groupBy(soloEndlessRun.mode),

    db
      .select({
        mode: soloDailyAttempt.mode,
        sessions: count(),
        wins: sql<number>`COUNT(*) FILTER (WHERE ${soloDailyAttempt.status} = 'WON')`,
        losses: sql<number>`COUNT(*) FILTER (WHERE ${soloDailyAttempt.status} = 'LOST')`,
        playtimeSec: sql<number>`COALESCE(SUM(${dailyDurationExpr}), 0)`,
        bestScore: sql<number>`COALESCE(MAX(${soloDailyAttempt.score}), 0)`,
        avgAttemptsUsed: sql<number | null>`AVG(${soloDailyAttempt.attemptsUsed})`,
        lastPlayedAt: sql<string | null>`MAX(COALESCE(${soloDailyAttempt.completedAt}, ${soloDailyAttempt.updatedAt}))`,
      })
      .from(soloDailyAttempt)
      .where(eq(soloDailyAttempt.userId, userId))
      .groupBy(soloDailyAttempt.mode),

    getUserSoloStreakStats(userId, "DAILY_CASEFILE", todayDateKey),
    getUserSoloStreakStats(userId, "DAILY_IMPOSTER", todayDateKey),

    db
      .select({ count: count() })
      .from(gameAward)
      .where(eq(gameAward.recipientUserId, userId)),

    db
      .select({
        userId: opponent.userId,
        name: sql<string>`MAX(${opponent.name})`,
        image: sql<string | null>`MAX(${opponent.image})`,
        matches: count(),
        wins: sql<number>`COUNT(*) FILTER (WHERE ${gamePlayer.outcome} = 'WIN')`,
        losses: sql<number>`COUNT(*) FILTER (WHERE ${gamePlayer.outcome} = 'LOSS')`,
      })
      .from(gamePlayer)
      .innerJoin(game, eq(gamePlayer.gameId, game.id))
      .innerJoin(
        opponent,
        and(
          eq(opponent.gameId, gamePlayer.gameId),
          ne(opponent.userId, userId),
        ),
      )
      .where(and(eq(gamePlayer.userId, userId), eq(game.mode, "GUESS_AGENT")))
      .groupBy(opponent.userId)
      .orderBy(desc(count()))
      .limit(1),
  ]);

  const modeMap = new Map<UserStatsModeKey, ModeStatEntry>();
  for (const def of ALL_MODES) {
    modeMap.set(def.key, createEmptyModeEntry(def.key, def.category));
  }

  let longestMatchSec = 0;

  for (const row of multiplayerRows) {
    if (!VALID_MODE_KEYS.has(row.mode)) continue;
    const entry = modeMap.get(row.mode as UserStatsModeKey);
    if (!entry) continue;
    const sessions = Number(row.sessions ?? 0);
    const wins = Number(row.wins ?? 0);
    const losses = Number(row.losses ?? 0);
    const draws = Number(row.draws ?? 0);
    const playtimeSec = Math.max(0, Math.round(Number(row.playtimeSec ?? 0)));
    const longest = Math.max(0, Math.round(Number(row.longestMatchSec ?? 0)));
    if (longest > longestMatchSec) longestMatchSec = longest;

    entry.sessions = sessions;
    entry.wins = wins;
    entry.losses = losses;
    entry.draws = draws;
    entry.playtimeSec = playtimeSec;
    entry.winRatePct = sessions > 0 ? Math.round((wins / sessions) * 100) : 0;
    entry.lastPlayedAt = toIsoOrNull(row.lastPlayedAt);
  }

  for (const row of endlessRows) {
    if (!VALID_MODE_KEYS.has(row.mode)) continue;
    const entry = modeMap.get(row.mode as UserStatsModeKey);
    if (!entry) continue;
    entry.sessions = Number(row.sessions ?? 0);
    entry.playtimeSec = Math.max(0, Math.round(Number(row.playtimeSec ?? 0)));
    entry.bestScore = Number(row.bestScore ?? 0);
    entry.bestRounds = Number(row.bestRounds ?? 0);
    entry.bestCombo = Number(row.bestCombo ?? 0);
    entry.totalRoundsCleared = Number(row.totalRoundsCleared ?? 0);
    entry.lastPlayedAt = toIsoOrNull(row.lastPlayedAt);
  }

  for (const row of dailyRows) {
    if (!VALID_MODE_KEYS.has(row.mode)) continue;
    const entry = modeMap.get(row.mode as UserStatsModeKey);
    if (!entry) continue;
    const sessions = Number(row.sessions ?? 0);
    const wins = Number(row.wins ?? 0);
    entry.sessions = sessions;
    entry.wins = wins;
    entry.losses = Number(row.losses ?? 0);
    entry.playtimeSec = Math.max(0, Math.round(Number(row.playtimeSec ?? 0)));
    entry.bestScore = Number(row.bestScore ?? 0);
    entry.winRatePct = sessions > 0 ? Math.round((wins / sessions) * 100) : 0;
    entry.avgAttemptsUsed =
      row.avgAttemptsUsed != null && Number.isFinite(Number(row.avgAttemptsUsed))
        ? Number(Number(row.avgAttemptsUsed).toFixed(1))
        : null;
    entry.lastPlayedAt = toIsoOrNull(row.lastPlayedAt);
  }

  const casefileEntry = modeMap.get("DAILY_CASEFILE");
  if (casefileEntry) {
    casefileEntry.currentStreak = casefileStreak.currentStreak;
    casefileEntry.bestStreak = casefileStreak.bestStreak;
  }

  const imposterDailyEntry = modeMap.get("DAILY_IMPOSTER");
  if (imposterDailyEntry) {
    imposterDailyEntry.currentStreak = imposterStreak.currentStreak;
    imposterDailyEntry.bestStreak = imposterStreak.bestStreak;
  }

  const modes = ALL_MODES.map((def) => modeMap.get(def.key)!);

  let multiplayerPlaytimeSec = 0;
  let soloPlaytimeSec = 0;
  let multiplayerMatches = 0;
  let multiplayerWins = 0;
  let endlessRuns = 0;
  let dailyAttempts = 0;
  let dailyWins = 0;

  for (const m of modes) {
    if (m.category === "multiplayer") {
      multiplayerPlaytimeSec += m.playtimeSec;
      multiplayerMatches += m.sessions;
      multiplayerWins += m.wins;
    } else if (m.category === "endless") {
      soloPlaytimeSec += m.playtimeSec;
      endlessRuns += m.sessions;
    } else {
      soloPlaytimeSec += m.playtimeSec;
      dailyAttempts += m.sessions;
      dailyWins += m.wins;
    }
  }

  const topRivalRow = rivalRows[0];
  const topRival: UserRivalStat | null = topRivalRow
    ? {
        userId: topRivalRow.userId,
        name: topRivalRow.name || "Player",
        image: topRivalRow.image ?? null,
        matches: Number(topRivalRow.matches ?? 0),
        wins: Number(topRivalRow.wins ?? 0),
        losses: Number(topRivalRow.losses ?? 0),
      }
    : null;

  return {
    userId: userRow.id,
    memberSince: userRow.createdAt.toISOString(),
    isAnonymous: Boolean(userRow.isAnonymous),
    overview: {
      totalPlaytimeSec: multiplayerPlaytimeSec + soloPlaytimeSec,
      multiplayerPlaytimeSec,
      soloPlaytimeSec,
      totalSessions: multiplayerMatches + endlessRuns + dailyAttempts,
      multiplayerMatches,
      multiplayerWins,
      multiplayerWinRatePct:
        multiplayerMatches > 0
          ? Math.round((multiplayerWins / multiplayerMatches) * 100)
          : 0,
      endlessRuns,
      dailyAttempts,
      dailyWins,
      activeDailyStreak: Math.max(
        casefileStreak.currentStreak,
        imposterStreak.currentStreak,
      ),
    },
    modes,
    highlights: {
      longestMatchSec,
      favoriteMode: pickFavoriteMode(modes),
      awardsCount: Number(awardsRows[0]?.count ?? 0),
      topRival,
    },
  };
}

export async function getAdminUsersStatsMap(
  userIds: string[],
): Promise<Map<string, AdminUserStatsSummary>> {
  const result = new Map<string, AdminUserStatsSummary>();
  if (userIds.length === 0) {
    return result;
  }

  const mpDurationExpr = sql<number>`
    CASE
      WHEN ${game.startedAt} IS NOT NULL AND ${game.endedAt} IS NOT NULL
      THEN LEAST(GREATEST(EXTRACT(EPOCH FROM (${game.endedAt} - ${game.startedAt})), 0), ${MULTIPLAYER_DURATION_CAP_SEC})
      ELSE 0
    END
  `;

  const endlessDurationExpr = sql<number>`
    CASE
      WHEN ${soloEndlessRun.activeSeconds} > 0
      THEN ${soloEndlessRun.activeSeconds}
      ELSE LEAST(GREATEST(EXTRACT(EPOCH FROM (COALESCE(${soloEndlessRun.completedAt}, ${soloEndlessRun.updatedAt}) - ${soloEndlessRun.startedAt})), 0), ${LEGACY_SOLO_DURATION_CAP_SEC})
    END
  `;

  const dailyDurationExpr = sql<number>`
    CASE
      WHEN ${soloDailyAttempt.activeSeconds} > 0
      THEN ${soloDailyAttempt.activeSeconds}
      ELSE LEAST(GREATEST(EXTRACT(EPOCH FROM (COALESCE(${soloDailyAttempt.completedAt}, ${soloDailyAttempt.updatedAt}) - ${soloDailyAttempt.startedAt})), 0), ${LEGACY_SOLO_DURATION_CAP_SEC})
    END
  `;

  const [mpRows, endlessRows, dailyRows] = await Promise.all([
    db
      .select({
        userId: gamePlayer.userId,
        mode: game.mode,
        sessions: count(),
        playtimeSec: sql<number>`COALESCE(SUM(${mpDurationExpr}), 0)`,
        lastPlayedAt: sql<string | null>`MAX(COALESCE(${game.endedAt}, ${gamePlayer.createdAt}))`,
      })
      .from(gamePlayer)
      .innerJoin(game, eq(gamePlayer.gameId, game.id))
      .where(inArray(gamePlayer.userId, userIds))
      .groupBy(gamePlayer.userId, game.mode),

    db
      .select({
        userId: soloEndlessRun.userId,
        mode: soloEndlessRun.mode,
        sessions: count(),
        playtimeSec: sql<number>`COALESCE(SUM(${endlessDurationExpr}), 0)`,
        lastPlayedAt: sql<string | null>`MAX(COALESCE(${soloEndlessRun.completedAt}, ${soloEndlessRun.updatedAt}))`,
      })
      .from(soloEndlessRun)
      .where(inArray(soloEndlessRun.userId, userIds))
      .groupBy(soloEndlessRun.userId, soloEndlessRun.mode),

    db
      .select({
        userId: soloDailyAttempt.userId,
        mode: soloDailyAttempt.mode,
        sessions: count(),
        playtimeSec: sql<number>`COALESCE(SUM(${dailyDurationExpr}), 0)`,
        lastPlayedAt: sql<string | null>`MAX(COALESCE(${soloDailyAttempt.completedAt}, ${soloDailyAttempt.updatedAt}))`,
      })
      .from(soloDailyAttempt)
      .where(inArray(soloDailyAttempt.userId, userIds))
      .groupBy(soloDailyAttempt.userId, soloDailyAttempt.mode),
  ]);

  const accumulators = new Map<
    string,
    {
      totalPlaytimeSec: number;
      multiplayerMatches: number;
      soloRuns: number;
      dailyAttempts: number;
      lastActiveAt: string | null;
      modes: Array<{
        mode: UserStatsModeKey;
        playtimeSec: number;
        sessions: number;
      }>;
    }
  >();

  const ensure = (id: string) => {
    let acc = accumulators.get(id);
    if (!acc) {
      acc = {
        totalPlaytimeSec: 0,
        multiplayerMatches: 0,
        soloRuns: 0,
        dailyAttempts: 0,
        lastActiveAt: null,
        modes: [],
      };
      accumulators.set(id, acc);
    }
    return acc;
  };

  const bumpLastActive = (acc: { lastActiveAt: string | null }, iso: string | null) => {
    if (!iso) return;
    if (!acc.lastActiveAt || iso > acc.lastActiveAt) {
      acc.lastActiveAt = iso;
    }
  };

  for (const row of mpRows) {
    const acc = ensure(row.userId);
    const sessions = Number(row.sessions ?? 0);
    const playtimeSec = Math.max(0, Math.round(Number(row.playtimeSec ?? 0)));
    acc.totalPlaytimeSec += playtimeSec;
    acc.multiplayerMatches += sessions;
    bumpLastActive(acc, toIsoOrNull(row.lastPlayedAt));
    if (VALID_MODE_KEYS.has(row.mode)) {
      acc.modes.push({
        mode: row.mode as UserStatsModeKey,
        playtimeSec,
        sessions,
      });
    }
  }

  for (const row of endlessRows) {
    const acc = ensure(row.userId);
    const sessions = Number(row.sessions ?? 0);
    const playtimeSec = Math.max(0, Math.round(Number(row.playtimeSec ?? 0)));
    acc.totalPlaytimeSec += playtimeSec;
    acc.soloRuns += sessions;
    bumpLastActive(acc, toIsoOrNull(row.lastPlayedAt));
    if (VALID_MODE_KEYS.has(row.mode)) {
      acc.modes.push({
        mode: row.mode as UserStatsModeKey,
        playtimeSec,
        sessions,
      });
    }
  }

  for (const row of dailyRows) {
    const acc = ensure(row.userId);
    const sessions = Number(row.sessions ?? 0);
    const playtimeSec = Math.max(0, Math.round(Number(row.playtimeSec ?? 0)));
    acc.totalPlaytimeSec += playtimeSec;
    acc.dailyAttempts += sessions;
    bumpLastActive(acc, toIsoOrNull(row.lastPlayedAt));
    if (VALID_MODE_KEYS.has(row.mode)) {
      acc.modes.push({
        mode: row.mode as UserStatsModeKey,
        playtimeSec,
        sessions,
      });
    }
  }

  for (const id of userIds) {
    const acc = accumulators.get(id);
    if (!acc) {
      result.set(id, {
        totalPlaytimeSec: 0,
        multiplayerMatches: 0,
        soloRuns: 0,
        dailyAttempts: 0,
        favoriteMode: null,
        lastActiveAt: null,
      });
      continue;
    }
    result.set(id, {
      totalPlaytimeSec: acc.totalPlaytimeSec,
      multiplayerMatches: acc.multiplayerMatches,
      soloRuns: acc.soloRuns,
      dailyAttempts: acc.dailyAttempts,
      favoriteMode: pickFavoriteMode(acc.modes),
      lastActiveAt: acc.lastActiveAt,
    });
  }

  return result;
}
