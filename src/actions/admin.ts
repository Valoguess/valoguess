"use server";

import { headers as getHeaders } from "next/headers";
import { unstable_rethrow } from "next/navigation";
import { updateTag } from "next/cache";
import { z } from "zod";
import {
  and,
  asc,
  count,
  desc,
  eq,
  gt,
  gte,
  inArray,
  isNotNull,
  isNull,
  lte,
  sql,
} from "drizzle-orm";
import { auth } from "@/lib/auth";
import { isAdminUser } from "@/lib/admin";
import {
  db,
  user,
  account,
  session,
  game,
  gamePlayer,
  gameAward,
  feedback,
  soloDailyAttempt,
  soloEndlessRun,
} from "@/db";
import { sanitizeActionUrl } from "@/lib/notifications";
import {
  LEGACY_SOLO_DURATION_CAP_SEC,
  MULTIPLAYER_DURATION_CAP_SEC,
  SOLO_ENDLESS_QUALIFYING_ROUNDS,
  type UserCareerStats,
} from "@/lib/stats/userStats";
import { createUserNotification } from "@/services/notifications";
import { getAdminUsersStatsMap, getUserCareerStats } from "@/services/userStats";
import { redis } from "@/lib/redis";
import { deleteImageByUrl } from "@/lib/cloudinary";
import { logger } from "@/lib/logger";
import ENV from "@/env";

export interface AdminPlayerRow {
  id: string;
  name: string;
  socketId: string | null;
  online: boolean;
  partyId: string | null;
  gameId: string | null;
  lastHeartbeatAt: number | null;
}

export interface AdminPartyRow {
  id: string;
  leaderId: string;
  memberCount: number;
  lastGameMode: string | null;
  members: Array<{ id: string; name: string }>;
}

export interface AdminGameRow {
  id: string;
  mode: string;
  status: string;
  hostId: string;
  playerCount: number;
  startedAt: number | null;
  turnNumber: number;
}

export interface AdminWebAppStats {
  uptimeSec: number;
  rssMB: number;
  heapUsedMB: number;
  nodeVersion: string;
}

export interface AdminOverviewData {
  server: {
    connectedSockets: number;
    onlinePlayers: number;
    trackedPlayers: number;
    activeParties: number;
    activeGames: number;
    redisStatus: string;
    uptimeSec: number;
    rssMB: number;
    heapUsedMB: number;
    serverTime: number;
  };
  players: AdminPlayerRow[];
  parties: AdminPartyRow[];
  games: AdminGameRow[];
}

export type AdminAuthType = "google" | "email" | "guest";

export type AdminDatePreset = "lifetime" | "1d" | "7d" | "30d" | "custom";
export type AdminSortDir = "asc" | "desc";

export interface AdminDateRangeQuery {
  preset: AdminDatePreset;
  from?: string;
  to?: string;
}

export interface AdminAccountsQuery {
  dateRange?: AdminDateRangeQuery;
  sortBy?: "joined" | "matches";
  sortDir?: AdminSortDir;
}

export interface AdminMatchesQuery {
  dateRange?: AdminDateRangeQuery;
  sortBy?: "played" | "duration";
  sortDir?: AdminSortDir;
}

export interface AdminAccountRow {
  id: string;
  name: string;
  username: string;
  email: string;
  emailVerified: boolean;
  authType: AdminAuthType;
  matchCount: number;
  totalPlaytimeSec: number;
  soloRuns: number;
  dailyAttempts: number;
  favoriteMode: string | null;
  lastActiveAt: string | null;
  createdAt: string;
}

export interface AdminAccountsData {
  stats: {
    total: number;
    google: number;
    email: number;
    guest: number;
    new24h: number;
    new7d: number;
    activeSessions: number;
    playedAtLeastOne: number;
  };
  accounts: AdminAccountRow[];
}

export interface AdminMatchRow {
  id: string;
  mode: string;
  playerCount: number;
  players: Array<{ name: string; outcome: string | null }>;
  winnerLabel: string;
  durationSec: number | null;
  createdAt: string;
}

export interface AdminMatchesData {
  stats: {
    total: number;
    guessAgent: number;
    thirdWheel: number;
    callouts: number;
    last24h: number;
    last7d: number;
    avgDurationSec: number | null;
  };
  matches: AdminMatchRow[];
}

export interface AdminSoloModeTotals {
  mapCallouts: number;
  abilityBlitz: number;
  killOrTag: number;
  imposterEndless: number;
  dailyCasefile: number;
  dailyImposter: number;
}

export interface AdminDailyMetric {
  day: string;
  signups: number;
  matches: number;
  soloGames: number;
  totalGames: number;
  playtimeSec: number;
  guessAgent: number;
  thirdWheel: number;
  callouts: number;
  soloModes: AdminSoloModeTotals;
  activePlayers: number;
}

export interface AdminAnalyticsData {
  summary: {
    totalUsers: number;
    totalMatches: number;
    totalSoloGames: number;
    totalGames: number;
    matches7d: number;
    soloGames7d: number;
    games7d: number;
    signups7d: number;
    dau24h: number;
    wau7d: number;
    returningPlayers: number;
    totalActivePlayers: number;
    signedUpConversionPct: number;
    avgMatchesPerActivePlayer7d: number;
    avgGamesPerActivePlayer7d: number;
    totalPlaytimeSec: number;
    partyPlaytimeSec: number;
    soloPlaytimeSec: number;
    playtime7dSec: number;
    modeTotals: {
      guessAgent: number;
      thirdWheel: number;
      callouts: number;
    };
    soloModeTotals: AdminSoloModeTotals;
  };
  daily: AdminDailyMetric[];
}

async function getAdminSession() {
  const headers = await getHeaders();
  const current = await auth.api.getSession({ headers });
  if (!current?.user || !isAdminUser(current.user)) {
    return null;
  }
  return current;
}

async function requireAdminSession(): Promise<boolean> {
  return Boolean(await getAdminSession());
}

function getWebAppStats(): AdminWebAppStats {
  const mem = process.memoryUsage();
  return {
    uptimeSec: Math.floor(process.uptime()),
    rssMB: Math.round(mem.rss / (1024 * 1024)),
    heapUsedMB: Math.round(mem.heapUsed / (1024 * 1024)),
    nodeVersion: process.version,
  };
}

async function loadAdminOverview(): Promise<{
  success: boolean;
  data?: AdminOverviewData;
  webApp?: AdminWebAppStats;
  error?: string;
}> {
  const webApp = getWebAppStats();

  const secret = ENV.ADMIN_SECRET;
  if (!secret || secret.length < 16) {
    return {
      success: false,
      webApp,
      error: "ADMIN_SECRET is not configured on the Next.js server",
    };
  }

  const baseUrl = ENV.INTERNAL_SOCKET_SERVER_URL.replace(/\/+$/, "");

  try {
    const res = await fetch(`${baseUrl}/admin/overview`, {
      method: "GET",
      headers: {
        authorization: `Bearer ${secret}`,
      },
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });

    if (!res.ok) {
      const payload = (await res.json().catch(() => null)) as { error?: string } | null;
      return {
        success: false,
        webApp,
        error: payload?.error || `Socket server returned ${res.status}`,
      };
    }

    const data = (await res.json()) as AdminOverviewData;
    return { success: true, data, webApp };
  } catch (err) {
    unstable_rethrow(err);
    logger.error({ err }, "Admin overview request failed");
    return {
      success: false,
      webApp,
      error: err instanceof Error ? err.message : "Failed to reach socket server",
    };
  }
}

export async function getAdminOverviewAction(): Promise<{
  success: boolean;
  data?: AdminOverviewData;
  webApp?: AdminWebAppStats;
  error?: string;
}> {
  if (!(await requireAdminSession())) {
    return { success: false, error: "Forbidden" };
  }

  return loadAdminOverview();
}

function resolveDateRange(dateRange?: AdminDateRangeQuery): {
  fromDate?: Date;
  toDate?: Date;
} {
  const preset = dateRange?.preset ?? "lifetime";
  const now = Date.now();

  if (preset === "1d") {
    return { fromDate: new Date(now - 86_400_000) };
  }
  if (preset === "7d") {
    return { fromDate: new Date(now - 7 * 86_400_000) };
  }
  if (preset === "30d") {
    return { fromDate: new Date(now - 30 * 86_400_000) };
  }
  if (preset === "custom") {
    const out: { fromDate?: Date; toDate?: Date } = {};
    if (dateRange?.from) {
      const parsedFrom = new Date(`${dateRange.from}T00:00:00.000Z`);
      if (!Number.isNaN(parsedFrom.getTime())) {
        out.fromDate = parsedFrom;
      }
    }
    if (dateRange?.to) {
      const parsedTo = new Date(`${dateRange.to}T23:59:59.999Z`);
      if (!Number.isNaN(parsedTo.getTime())) {
        out.toDate = parsedTo;
      }
    }
    return out;
  }

  return {};
}

async function loadAdminAccounts(
  query?: AdminAccountsQuery,
): Promise<{
  success: boolean;
  data?: AdminAccountsData;
  error?: string;
}> {
  try {
    const now = Date.now();
    const dayAgo = new Date(now - 86_400_000);
    const weekAgo = new Date(now - 7 * 86_400_000);
    const nowDate = new Date(now);
    const { fromDate, toDate } = resolveDateRange(query?.dateRange);
    const sortBy = query?.sortBy ?? "joined";
    const sortDir = query?.sortDir ?? "desc";

    const userConditions = [];
    if (fromDate) userConditions.push(gte(user.createdAt, fromDate));
    if (toDate) userConditions.push(lte(user.createdAt, toDate));
    const userWhere = userConditions.length > 0 ? and(...userConditions) : undefined;

    const matchCountExpr = sql<number>`count(${gamePlayer.id})`;
    const orderExpr =
      sortBy === "matches"
        ? sortDir === "asc"
          ? [asc(matchCountExpr), desc(user.createdAt)]
          : [desc(matchCountExpr), desc(user.createdAt)]
        : sortDir === "asc"
          ? [asc(user.createdAt)]
          : [desc(user.createdAt)];

    const [
      userCountRows,
      googleRows,
      recentNewUserRows,
      activeSessionRows,
      playedRows,
      recentUsers,
    ] = await Promise.all([
      db
        .select({
          total: count(),
          guest: sql<number>`count(*) filter (where ${user.isAnonymous} = true)`,
        })
        .from(user)
        .where(userWhere),
      db
        .select({
          value: sql<number>`count(distinct ${account.userId})`,
        })
        .from(account)
        .innerJoin(user, eq(account.userId, user.id))
        .where(
          userWhere
            ? and(
                eq(account.providerId, "google"),
                sql`NOT COALESCE(${user.isAnonymous}, false)`,
                userWhere,
              )
            : and(
                eq(account.providerId, "google"),
                sql`NOT COALESCE(${user.isAnonymous}, false)`,
              ),
        ),
      db
        .select({
          new24h: sql<number>`count(*) filter (where ${user.createdAt} >= ${dayAgo})`,
          new7d: sql<number>`count(*) filter (where ${user.createdAt} >= ${weekAgo})`,
        })
        .from(user)
        .where(gte(user.createdAt, weekAgo)),
      db.select({ value: count() }).from(session).where(gt(session.expiresAt, nowDate)),
      userWhere
        ? db
            .select({
              value: sql<number>`count(distinct ${gamePlayer.userId})`,
            })
            .from(gamePlayer)
            .innerJoin(user, eq(gamePlayer.userId, user.id))
            .where(userWhere)
        : db
            .select({
              value: sql<number>`count(distinct ${gamePlayer.userId})`,
            })
            .from(gamePlayer),
      db
        .select({
          id: user.id,
          name: user.name,
          username: user.username,
          email: user.email,
          emailVerified: user.emailVerified,
          isAnonymous: user.isAnonymous,
          createdAt: user.createdAt,
          matchCount: matchCountExpr,
        })
        .from(user)
        .leftJoin(gamePlayer, eq(gamePlayer.userId, user.id))
        .where(userWhere)
        .groupBy(
          user.id,
          user.name,
          user.username,
          user.email,
          user.emailVerified,
          user.isAnonymous,
          user.createdAt,
        )
        .orderBy(...orderExpr)
        .limit(300),
    ]);

    const total = Number(userCountRows[0]?.total ?? 0);
    const guest = Number(userCountRows[0]?.guest ?? 0);
    const google = Number(googleRows[0]?.value ?? 0);
    const email = Math.max(0, total - guest - google);
    const new24h = Number(recentNewUserRows[0]?.new24h ?? 0);
    const new7d = Number(recentNewUserRows[0]?.new7d ?? 0);
    const activeSessions = Number(activeSessionRows[0]?.value ?? 0);
    const playedAtLeastOne = Number(playedRows[0]?.value ?? 0);

    const userIds = recentUsers.map((row) => row.id);
    const googleIds = new Set<string>();
    const [accountRows, userStatsMap] =
      userIds.length > 0
        ? await Promise.all([
            db
              .select({
                userId: account.userId,
                providerId: account.providerId,
              })
              .from(account)
              .where(inArray(account.userId, userIds)),
            getAdminUsersStatsMap(userIds),
          ])
        : [[], new Map()];

    for (const acc of accountRows) {
      if (acc.providerId === "google") {
        googleIds.add(acc.userId);
      }
    }

    const accounts: AdminAccountRow[] = recentUsers.map((row) => {
      const authType: AdminAuthType = row.isAnonymous
        ? "guest"
        : googleIds.has(row.id)
          ? "google"
          : "email";
      const statsSummary = userStatsMap.get(row.id);

      return {
        id: row.id,
        name: row.name,
        username: row.username,
        email: row.email,
        emailVerified: row.emailVerified,
        authType,
        matchCount: Number(row.matchCount ?? 0),
        totalPlaytimeSec: statsSummary?.totalPlaytimeSec ?? 0,
        soloRuns: statsSummary?.soloRuns ?? 0,
        dailyAttempts: statsSummary?.dailyAttempts ?? 0,
        favoriteMode: statsSummary?.favoriteMode ?? null,
        lastActiveAt: statsSummary?.lastActiveAt ?? null,
        createdAt: row.createdAt.toISOString(),
      };
    });

    return {
      success: true,
      data: {
        stats: {
          total,
          google,
          email,
          guest,
          new24h,
          new7d,
          activeSessions,
          playedAtLeastOne,
        },
        accounts,
      },
    };
  } catch (err) {
    unstable_rethrow(err);
    logger.error({ err }, "Admin accounts query failed");
    return {
      success: false,
      error: "Failed to load accounts",
    };
  }
}

export async function getAdminAccountsAction(
  query?: AdminAccountsQuery,
): Promise<{
  success: boolean;
  data?: AdminAccountsData;
  error?: string;
}> {
  if (!(await requireAdminSession())) {
    return { success: false, error: "Forbidden" };
  }

  return loadAdminAccounts(query);
}

function formatWinReason(reason: unknown): string | null {
  if (typeof reason !== "string" || !reason.trim()) return null;
  return reason
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function resolveWinnerLabel(
  mode: string,
  summary: Record<string, unknown> | null,
  players: Array<{ name: string; outcome: string | null }>,
): string {
  if (mode === "CALLOUTS" && summary) {
    const winnerTeam = summary.winnerTeam;
    if (winnerTeam === "ATTACK" || winnerTeam === "DEFENSE") {
      const base = winnerTeam === "ATTACK" ? "Attack" : "Defense";
      const reason = formatWinReason(summary.winReason);
      return reason ? `${base} (${reason})` : base;
    }
  }

  const winner = players.find((p) => p.outcome === "WIN");
  if (winner) return winner.name;

  if (players.some((p) => p.outcome === "DRAW")) return "Draw";
  return "—";
}

async function loadAdminMatches(
  query?: AdminMatchesQuery,
): Promise<{
  success: boolean;
  data?: AdminMatchesData;
  error?: string;
}> {
  try {
    const now = Date.now();
    const dayAgo = new Date(now - 86_400_000);
    const weekAgo = new Date(now - 7 * 86_400_000);
    const { fromDate, toDate } = resolveDateRange(query?.dateRange);
    const sortBy = query?.sortBy ?? "played";
    const sortDir = query?.sortDir ?? "desc";

    const gameConditions = [];
    if (fromDate) gameConditions.push(gte(game.createdAt, fromDate));
    if (toDate) gameConditions.push(lte(game.createdAt, toDate));
    const gameWhere = gameConditions.length > 0 ? and(...gameConditions) : undefined;

    const durationExpr = sql<number | null>`EXTRACT(EPOCH FROM (${game.endedAt} - ${game.startedAt}))`;
    const orderExpr =
      sortBy === "duration"
        ? sortDir === "asc"
          ? [sql`${durationExpr} ASC NULLS LAST`, desc(game.createdAt)]
          : [sql`${durationExpr} DESC NULLS LAST`, desc(game.createdAt)]
        : sortDir === "asc"
          ? [asc(game.createdAt)]
          : [desc(game.createdAt)];

    const [matchStatsRows, recentMatchCountRows, recentGames] = await Promise.all([
      db
        .select({
          total: count(),
          guessAgent: sql<number>`count(*) filter (where ${game.mode} = 'GUESS_AGENT')`,
          thirdWheel: sql<number>`count(*) filter (where ${game.mode} = 'THIRD_WHEEL')`,
          callouts: sql<number>`count(*) filter (where ${game.mode} = 'CALLOUTS')`,
          avgDuration: sql<number | null>`AVG(EXTRACT(EPOCH FROM (${game.endedAt} - ${game.startedAt}))) filter (where ${game.startedAt} is not null and ${game.endedAt} is not null)`,
        })
        .from(game)
        .where(gameWhere),
      db
        .select({
          last24h: sql<number>`count(*) filter (where ${game.createdAt} >= ${dayAgo})`,
          last7d: sql<number>`count(*) filter (where ${game.createdAt} >= ${weekAgo})`,
        })
        .from(game)
        .where(gte(game.createdAt, weekAgo)),
      db
        .select({
          id: game.id,
          mode: game.mode,
          summary: game.summary,
          startedAt: game.startedAt,
          endedAt: game.endedAt,
          createdAt: game.createdAt,
        })
        .from(game)
        .where(gameWhere)
        .orderBy(...orderExpr)
        .limit(200),
    ]);

    const gameIds = recentGames.map((row) => row.id);
    const playersByGame = new Map<
      string,
      Array<{ name: string; outcome: string | null }>
    >();

    if (gameIds.length > 0) {
      const playerRows = await db
        .select({
          gameId: gamePlayer.gameId,
          name: gamePlayer.name,
          outcome: gamePlayer.outcome,
        })
        .from(gamePlayer)
        .where(inArray(gamePlayer.gameId, gameIds));

      for (const row of playerRows) {
        const list = playersByGame.get(row.gameId) ?? [];
        list.push({ name: row.name, outcome: row.outcome });
        playersByGame.set(row.gameId, list);
      }
    }

    const avgRaw = matchStatsRows[0]?.avgDuration;
    const avgDurationSec =
      avgRaw != null && Number.isFinite(Number(avgRaw))
        ? Math.max(0, Math.round(Number(avgRaw)))
        : null;

    const matches: AdminMatchRow[] = recentGames.map((row) => {
      const players = playersByGame.get(row.id) ?? [];
      const durationSec =
        row.startedAt && row.endedAt
          ? Math.max(0, Math.round((row.endedAt.getTime() - row.startedAt.getTime()) / 1000))
          : null;

      return {
        id: row.id,
        mode: row.mode,
        playerCount: players.length,
        players,
        winnerLabel: resolveWinnerLabel(row.mode, row.summary, players),
        durationSec,
        createdAt: row.createdAt.toISOString(),
      };
    });

    return {
      success: true,
      data: {
        stats: {
          total: Number(matchStatsRows[0]?.total ?? 0),
          guessAgent: Number(matchStatsRows[0]?.guessAgent ?? 0),
          thirdWheel: Number(matchStatsRows[0]?.thirdWheel ?? 0),
          callouts: Number(matchStatsRows[0]?.callouts ?? 0),
          last24h: Number(recentMatchCountRows[0]?.last24h ?? 0),
          last7d: Number(recentMatchCountRows[0]?.last7d ?? 0),
          avgDurationSec,
        },
        matches,
      },
    };
  } catch (err) {
    unstable_rethrow(err);
    logger.error({ err }, "Admin matches query failed");
    return {
      success: false,
      error: "Failed to load matches",
    };
  }
}

export async function getAdminMatchesAction(
  query?: AdminMatchesQuery,
): Promise<{
  success: boolean;
  data?: AdminMatchesData;
  error?: string;
}> {
  if (!(await requireAdminSession())) {
    return { success: false, error: "Forbidden" };
  }

  return loadAdminMatches(query);
}

async function loadAdminAnalytics(): Promise<{
  success: boolean;
  data?: AdminAnalyticsData;
  error?: string;
}> {
  try {
    const now = new Date();
    const dayAgo = new Date(now.getTime() - 86_400_000);
    const weekAgo = new Date(now.getTime() - 7 * 86_400_000);
    const sevenDaysStart = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - 6),
    );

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

    const endlessActivityAt = sql`COALESCE(${soloEndlessRun.completedAt}, ${soloEndlessRun.updatedAt})`;
    const endlessQualifying = sql`(${soloEndlessRun.status} = 'FINISHED' OR ${soloEndlessRun.roundsCleared} >= ${SOLO_ENDLESS_QUALIFYING_ROUNDS})`;

    const dailyActivityAt = sql`COALESCE(${soloDailyAttempt.completedAt}, ${soloDailyAttempt.updatedAt})`;
    const dailyQualifying = sql`(${soloDailyAttempt.status} != 'IN_PROGRESS')`;

    const [
      activeStatsRows,
      returningRows,
      userStatsRows,
      gameStatsRows,
      partyPlaytimeRows,
      endlessStatsRows,
      dailySoloStatsRows,
      dailySignupsRows,
      dailyMatchesRows,
      dailyPartyPlaytimeRows,
      dailyEndlessRows,
      dailySoloAttemptRows,
      dailyActiveRows,
    ] = await Promise.all([
      db.execute(sql`
        WITH all_activity AS (
          SELECT user_id, created_at AS activity_at FROM game_player
          UNION ALL
          SELECT user_id, COALESCE(completed_at, updated_at) AS activity_at FROM solo_endless_run
          WHERE rounds_cleared > 0 OR status = 'FINISHED' OR active_seconds > 0
          UNION ALL
          SELECT user_id, COALESCE(completed_at, updated_at) AS activity_at FROM solo_daily_attempt
          WHERE attempts_used > 0 OR status != 'IN_PROGRESS' OR active_seconds > 0
        )
        SELECT
          COUNT(DISTINCT user_id) FILTER (WHERE activity_at >= ${dayAgo})::int AS dau24h,
          COUNT(DISTINCT user_id) FILTER (WHERE activity_at >= ${weekAgo})::int AS wau7d,
          COUNT(DISTINCT user_id)::int AS total_active
        FROM all_activity
      `),
      db.execute(sql`
        WITH all_activity AS (
          SELECT user_id, created_at AS activity_at FROM game_player
          UNION ALL
          SELECT user_id, COALESCE(completed_at, updated_at) AS activity_at FROM solo_endless_run
          WHERE rounds_cleared > 0 OR status = 'FINISHED' OR active_seconds > 0
          UNION ALL
          SELECT user_id, COALESCE(completed_at, updated_at) AS activity_at FROM solo_daily_attempt
          WHERE attempts_used > 0 OR status != 'IN_PROGRESS' OR active_seconds > 0
        )
        SELECT COUNT(*)::int AS value
        FROM (
          SELECT user_id
          FROM all_activity
          GROUP BY user_id
          HAVING COUNT(DISTINCT DATE_TRUNC('day', activity_at AT TIME ZONE 'UTC')) >= 2
        ) t
      `),
      db
        .select({
          totalUsers: count(),
          signedUpUsers: sql<number>`count(*) filter (where NOT COALESCE(${user.isAnonymous}, false))`,
          signups7d: sql<number>`count(*) filter (where ${user.createdAt} >= ${weekAgo})`,
        })
        .from(user),
      db
        .select({
          totalMatches: count(),
          matches7d: sql<number>`count(*) filter (where ${game.createdAt} >= ${weekAgo})`,
          guessAgent: sql<number>`count(*) filter (where ${game.mode} = 'GUESS_AGENT')`,
          thirdWheel: sql<number>`count(*) filter (where ${game.mode} = 'THIRD_WHEEL')`,
          callouts: sql<number>`count(*) filter (where ${game.mode} = 'CALLOUTS')`,
        })
        .from(game),
      db
        .select({
          totalPlaytimeSec: sql<number>`COALESCE(SUM(${mpDurationExpr}), 0)`,
          playtime7dSec: sql<number>`COALESCE(SUM(${mpDurationExpr}) FILTER (WHERE ${game.createdAt} >= ${weekAgo}), 0)`,
        })
        .from(gamePlayer)
        .innerJoin(game, eq(gamePlayer.gameId, game.id)),
      db
        .select({
          totalQualifying: sql<number>`COUNT(*) FILTER (WHERE ${endlessQualifying})`,
          qualifying7d: sql<number>`COUNT(*) FILTER (WHERE ${endlessQualifying} AND ${endlessActivityAt} >= ${weekAgo})`,
          mapCallouts: sql<number>`COUNT(*) FILTER (WHERE ${endlessQualifying} AND ${soloEndlessRun.mode} = 'MAP_CALLOUTS')`,
          abilityBlitz: sql<number>`COUNT(*) FILTER (WHERE ${endlessQualifying} AND ${soloEndlessRun.mode} = 'ABILITY_BLITZ')`,
          killOrTag: sql<number>`COUNT(*) FILTER (WHERE ${endlessQualifying} AND ${soloEndlessRun.mode} = 'KILL_OR_TAG')`,
          imposterEndless: sql<number>`COUNT(*) FILTER (WHERE ${endlessQualifying} AND ${soloEndlessRun.mode} = 'IMPOSTER_ENDLESS')`,
          totalPlaytimeSec: sql<number>`COALESCE(SUM(${endlessDurationExpr}), 0)`,
          playtime7dSec: sql<number>`COALESCE(SUM(${endlessDurationExpr}) FILTER (WHERE ${endlessActivityAt} >= ${weekAgo}), 0)`,
        })
        .from(soloEndlessRun),
      db
        .select({
          totalQualifying: sql<number>`COUNT(*) FILTER (WHERE ${dailyQualifying})`,
          qualifying7d: sql<number>`COUNT(*) FILTER (WHERE ${dailyQualifying} AND ${dailyActivityAt} >= ${weekAgo})`,
          dailyCasefile: sql<number>`COUNT(*) FILTER (WHERE ${dailyQualifying} AND ${soloDailyAttempt.mode} = 'DAILY_CASEFILE')`,
          dailyImposter: sql<number>`COUNT(*) FILTER (WHERE ${dailyQualifying} AND ${soloDailyAttempt.mode} = 'DAILY_IMPOSTER')`,
          totalPlaytimeSec: sql<number>`COALESCE(SUM(${dailyDurationExpr}), 0)`,
          playtime7dSec: sql<number>`COALESCE(SUM(${dailyDurationExpr}) FILTER (WHERE ${dailyActivityAt} >= ${weekAgo}), 0)`,
        })
        .from(soloDailyAttempt),
      db
        .select({
          day: sql<string>`to_char(DATE_TRUNC('day', ${user.createdAt} AT TIME ZONE 'UTC'), 'YYYY-MM-DD')`,
          value: count(),
        })
        .from(user)
        .where(gte(user.createdAt, sevenDaysStart))
        .groupBy(sql`1`),
      db
        .select({
          day: sql<string>`to_char(DATE_TRUNC('day', ${game.createdAt} AT TIME ZONE 'UTC'), 'YYYY-MM-DD')`,
          mode: game.mode,
          value: count(),
        })
        .from(game)
        .where(gte(game.createdAt, sevenDaysStart))
        .groupBy(sql`1, ${game.mode}`),
      db
        .select({
          day: sql<string>`to_char(DATE_TRUNC('day', ${game.createdAt} AT TIME ZONE 'UTC'), 'YYYY-MM-DD')`,
          playtimeSec: sql<number>`COALESCE(SUM(${mpDurationExpr}), 0)`,
        })
        .from(gamePlayer)
        .innerJoin(game, eq(gamePlayer.gameId, game.id))
        .where(gte(game.createdAt, sevenDaysStart))
        .groupBy(sql`1`),
      db
        .select({
          day: sql<string>`to_char(DATE_TRUNC('day', ${endlessActivityAt} AT TIME ZONE 'UTC'), 'YYYY-MM-DD')`,
          mode: soloEndlessRun.mode,
          qualifying: sql<number>`COUNT(*) FILTER (WHERE ${endlessQualifying})`,
          playtimeSec: sql<number>`COALESCE(SUM(${endlessDurationExpr}), 0)`,
        })
        .from(soloEndlessRun)
        .where(sql`${endlessActivityAt} >= ${sevenDaysStart}`)
        .groupBy(sql`1, ${soloEndlessRun.mode}`),
      db
        .select({
          day: sql<string>`to_char(DATE_TRUNC('day', ${dailyActivityAt} AT TIME ZONE 'UTC'), 'YYYY-MM-DD')`,
          mode: soloDailyAttempt.mode,
          qualifying: sql<number>`COUNT(*) FILTER (WHERE ${dailyQualifying})`,
          playtimeSec: sql<number>`COALESCE(SUM(${dailyDurationExpr}), 0)`,
        })
        .from(soloDailyAttempt)
        .where(sql`${dailyActivityAt} >= ${sevenDaysStart}`)
        .groupBy(sql`1, ${soloDailyAttempt.mode}`),
      db.execute(sql`
        WITH all_activity AS (
          SELECT user_id, created_at AS activity_at FROM game_player
          UNION ALL
          SELECT user_id, COALESCE(completed_at, updated_at) AS activity_at FROM solo_endless_run
          WHERE rounds_cleared > 0 OR status = 'FINISHED' OR active_seconds > 0
          UNION ALL
          SELECT user_id, COALESCE(completed_at, updated_at) AS activity_at FROM solo_daily_attempt
          WHERE attempts_used > 0 OR status != 'IN_PROGRESS' OR active_seconds > 0
        )
        SELECT
          to_char(DATE_TRUNC('day', activity_at AT TIME ZONE 'UTC'), 'YYYY-MM-DD') AS day,
          COUNT(DISTINCT user_id)::int AS value
        FROM all_activity
        WHERE activity_at >= ${sevenDaysStart}
        GROUP BY 1
      `),
    ]);

    const activeRaw = (
      activeStatsRows as unknown as {
        rows?: Array<{ dau24h: number; wau7d: number; total_active: number }>;
      }
    ).rows;
    const dau24h = Number(activeRaw?.[0]?.dau24h ?? 0);
    const wau7d = Number(activeRaw?.[0]?.wau7d ?? 0);
    const totalActivePlayers = Number(activeRaw?.[0]?.total_active ?? 0);
    const returningRaw = (
      returningRows as unknown as { rows?: Array<{ value: number }> }
    ).rows;
    const returningPlayers = Number(returningRaw?.[0]?.value ?? 0);
    const dailyActiveRaw =
      (
        dailyActiveRows as unknown as {
          rows?: Array<{ day: string; value: number }>;
        }
      ).rows ?? [];

    const totalUsers = Number(userStatsRows[0]?.totalUsers ?? 0);
    const signedUpUsers = Number(userStatsRows[0]?.signedUpUsers ?? 0);
    const signups7d = Number(userStatsRows[0]?.signups7d ?? 0);
    const totalMatches = Number(gameStatsRows[0]?.totalMatches ?? 0);
    const matches7d = Number(gameStatsRows[0]?.matches7d ?? 0);

    const modeTotals = {
      guessAgent: Number(gameStatsRows[0]?.guessAgent ?? 0),
      thirdWheel: Number(gameStatsRows[0]?.thirdWheel ?? 0),
      callouts: Number(gameStatsRows[0]?.callouts ?? 0),
    };

    const endlessQualifyingTotal = Number(endlessStatsRows[0]?.totalQualifying ?? 0);
    const endlessQualifying7d = Number(endlessStatsRows[0]?.qualifying7d ?? 0);
    const dailyQualifyingTotal = Number(dailySoloStatsRows[0]?.totalQualifying ?? 0);
    const dailyQualifying7d = Number(dailySoloStatsRows[0]?.qualifying7d ?? 0);
    const totalSoloGames = endlessQualifyingTotal + dailyQualifyingTotal;
    const soloGames7d = endlessQualifying7d + dailyQualifying7d;
    const totalGames = totalMatches + totalSoloGames;
    const games7d = matches7d + soloGames7d;

    const soloModeTotals: AdminSoloModeTotals = {
      mapCallouts: Number(endlessStatsRows[0]?.mapCallouts ?? 0),
      abilityBlitz: Number(endlessStatsRows[0]?.abilityBlitz ?? 0),
      killOrTag: Number(endlessStatsRows[0]?.killOrTag ?? 0),
      imposterEndless: Number(endlessStatsRows[0]?.imposterEndless ?? 0),
      dailyCasefile: Number(dailySoloStatsRows[0]?.dailyCasefile ?? 0),
      dailyImposter: Number(dailySoloStatsRows[0]?.dailyImposter ?? 0),
    };

    const partyPlaytimeSec = Math.round(
      Number(partyPlaytimeRows[0]?.totalPlaytimeSec ?? 0),
    );
    const partyPlaytime7dSec = Math.round(
      Number(partyPlaytimeRows[0]?.playtime7dSec ?? 0),
    );
    const soloPlaytimeSec = Math.round(
      Number(endlessStatsRows[0]?.totalPlaytimeSec ?? 0) +
        Number(dailySoloStatsRows[0]?.totalPlaytimeSec ?? 0),
    );
    const soloPlaytime7dSec = Math.round(
      Number(endlessStatsRows[0]?.playtime7dSec ?? 0) +
        Number(dailySoloStatsRows[0]?.playtime7dSec ?? 0),
    );
    const totalPlaytimeSec = partyPlaytimeSec + soloPlaytimeSec;
    const playtime7dSec = partyPlaytime7dSec + soloPlaytime7dSec;

    const signedUpConversionPct =
      totalUsers > 0 ? Math.round((signedUpUsers / totalUsers) * 100) : 0;
    const avgMatchesPerActivePlayer7d =
      wau7d > 0 ? Number((matches7d / wau7d).toFixed(1)) : 0;
    const avgGamesPerActivePlayer7d =
      wau7d > 0 ? Number((games7d / wau7d).toFixed(1)) : 0;

    const dailyMap = new Map<string, AdminDailyMetric>();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(
        Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - i),
      );
      const key = d.toISOString().slice(0, 10);
      dailyMap.set(key, {
        day: key,
        signups: 0,
        matches: 0,
        soloGames: 0,
        totalGames: 0,
        playtimeSec: 0,
        guessAgent: 0,
        thirdWheel: 0,
        callouts: 0,
        soloModes: {
          mapCallouts: 0,
          abilityBlitz: 0,
          killOrTag: 0,
          imposterEndless: 0,
          dailyCasefile: 0,
          dailyImposter: 0,
        },
        activePlayers: 0,
      });
    }

    for (const row of dailySignupsRows) {
      const bucket = dailyMap.get(row.day);
      if (bucket) bucket.signups = Number(row.value ?? 0);
    }

    for (const row of dailyMatchesRows) {
      const bucket = dailyMap.get(row.day);
      if (!bucket) continue;
      const value = Number(row.value ?? 0);
      bucket.matches += value;
      bucket.totalGames += value;
      if (row.mode === "GUESS_AGENT") bucket.guessAgent += value;
      if (row.mode === "THIRD_WHEEL") bucket.thirdWheel += value;
      if (row.mode === "CALLOUTS") bucket.callouts += value;
    }

    for (const row of dailyPartyPlaytimeRows) {
      const bucket = dailyMap.get(row.day);
      if (bucket) {
        bucket.playtimeSec += Math.round(Number(row.playtimeSec ?? 0));
      }
    }

    for (const row of dailyEndlessRows) {
      const bucket = dailyMap.get(row.day);
      if (!bucket) continue;
      const qualifying = Number(row.qualifying ?? 0);
      bucket.soloGames += qualifying;
      bucket.totalGames += qualifying;
      bucket.playtimeSec += Math.round(Number(row.playtimeSec ?? 0));
      if (row.mode === "MAP_CALLOUTS") bucket.soloModes.mapCallouts += qualifying;
      if (row.mode === "ABILITY_BLITZ") bucket.soloModes.abilityBlitz += qualifying;
      if (row.mode === "KILL_OR_TAG") bucket.soloModes.killOrTag += qualifying;
      if (row.mode === "IMPOSTER_ENDLESS") bucket.soloModes.imposterEndless += qualifying;
    }

    for (const row of dailySoloAttemptRows) {
      const bucket = dailyMap.get(row.day);
      if (!bucket) continue;
      const qualifying = Number(row.qualifying ?? 0);
      bucket.soloGames += qualifying;
      bucket.totalGames += qualifying;
      bucket.playtimeSec += Math.round(Number(row.playtimeSec ?? 0));
      if (row.mode === "DAILY_CASEFILE") bucket.soloModes.dailyCasefile += qualifying;
      if (row.mode === "DAILY_IMPOSTER") bucket.soloModes.dailyImposter += qualifying;
    }

    for (const row of dailyActiveRaw) {
      const bucket = dailyMap.get(row.day);
      if (bucket) bucket.activePlayers = Number(row.value ?? 0);
    }

    return {
      success: true,
      data: {
        summary: {
          totalUsers,
          totalMatches,
          totalSoloGames,
          totalGames,
          matches7d,
          soloGames7d,
          games7d,
          signups7d,
          dau24h,
          wau7d,
          returningPlayers,
          totalActivePlayers,
          signedUpConversionPct,
          avgMatchesPerActivePlayer7d,
          avgGamesPerActivePlayer7d,
          totalPlaytimeSec,
          partyPlaytimeSec,
          soloPlaytimeSec,
          playtime7dSec,
          modeTotals,
          soloModeTotals,
        },
        daily: Array.from(dailyMap.values()),
      },
    };
  } catch (err) {
    unstable_rethrow(err);
    logger.error({ err }, "Admin analytics query failed");
    return {
      success: false,
      error: "Failed to load analytics",
    };
  }
}

export async function getAdminAnalyticsAction(): Promise<{
  success: boolean;
  data?: AdminAnalyticsData;
  error?: string;
}> {
  if (!(await requireAdminSession())) {
    return { success: false, error: "Forbidden" };
  }

  return loadAdminAnalytics();
}

export async function deleteAdminAccountAction(
  targetUserId: string,
): Promise<{ success: boolean; error?: string }> {
  const adminSession = await getAdminSession();
  if (!adminSession) {
    return { success: false, error: "Forbidden" };
  }

  const cleanId = targetUserId.trim();
  if (!cleanId) {
    return { success: false, error: "Invalid account id" };
  }

  if (cleanId === adminSession.user.id) {
    return { success: false, error: "Cannot delete your own admin account" };
  }

  try {
    const result = await db.transaction(async (tx) => {
      const [target] = await tx
        .select({
          id: user.id,
          email: user.email,
          isAnonymous: user.isAnonymous,
          image: user.image,
        })
        .from(user)
        .where(eq(user.id, cleanId))
        .limit(1);

      if (!target) {
        return { ok: false as const, error: "Account not found" };
      }

      if (isAdminUser(target)) {
        return { ok: false as const, error: "Cannot delete an admin account" };
      }

      const [playerRows, hostedRows, awardRows] = await Promise.all([
        tx
          .select({ value: count() })
          .from(gamePlayer)
          .where(eq(gamePlayer.userId, cleanId)),
        tx
          .select({ value: count() })
          .from(game)
          .where(eq(game.hostId, cleanId)),
        tx
          .select({ value: count() })
          .from(gameAward)
          .where(eq(gameAward.recipientUserId, cleanId)),
      ]);

      const totalRefs =
        Number(playerRows[0]?.value ?? 0) +
        Number(hostedRows[0]?.value ?? 0) +
        Number(awardRows[0]?.value ?? 0);

      if (totalRefs > 0) {
        return {
          ok: false as const,
          error: "Only accounts with 0 matches can be deleted",
        };
      }

      const userSessions = await tx
        .select({ token: session.token })
        .from(session)
        .where(eq(session.userId, cleanId));

      await tx.delete(user).where(eq(user.id, cleanId));

      return {
        ok: true as const,
        image: target.image,
        sessionTokens: userSessions.map((s) => s.token),
      };
    });

    if (!result.ok) {
      return { success: false, error: result.error };
    }

    try {
      const activeSessionsKey = `better-auth:active-sessions-${cleanId}`;
      const rawActiveSessions = await redis.get(activeSessionsKey);
      const redisSessionTokens: string[] = [];
      if (rawActiveSessions) {
        try {
          const parsed = JSON.parse(rawActiveSessions) as unknown;
          if (Array.isArray(parsed)) {
            for (const item of parsed) {
              if (typeof item === "string" && item) {
                redisSessionTokens.push(item);
              } else if (
                item &&
                typeof item === "object" &&
                "token" in item &&
                typeof (item as { token?: unknown }).token === "string"
              ) {
                redisSessionTokens.push((item as { token: string }).token);
              }
            }
          }
        } catch {
        }
      }

      const tokenSet = new Set([
        ...result.sessionTokens,
        ...redisSessionTokens,
      ]);
      const redisKeys = [
        activeSessionsKey,
        ...Array.from(tokenSet, (t) => `better-auth:${t}`),
      ];
      if (redisKeys.length > 0) {
        await redis.unlink(...redisKeys);
      }
    } catch (redisErr) {
      logger.warn({ err: redisErr, deletedUserId: cleanId }, "Failed to clear Redis keys for deleted account");
    }

    if (result.image && result.image.includes("res.cloudinary.com")) {
      void deleteImageByUrl(result.image, cleanId).catch(() => {});
    }

    updateTag("users");
    updateTag(`user-${cleanId}`);
    updateTag("public-stats");
    updateTag("leaderboard");

    logger.info(
      { adminEmail: adminSession.user.email, deletedUserId: cleanId },
      "Admin deleted 0-match account",
    );

    return { success: true };
  } catch (err) {
    unstable_rethrow(err);
    logger.error({ err, targetUserId: cleanId }, "Admin delete account failed");
    return {
      success: false,
      error: "Failed to delete account",
    };
  }
}

export interface AdminFeedbackItem {
  id: string;
  userId: string | null;
  userName: string;
  category: "BUG" | "IDEA" | "OTHER" | null;
  enjoyed: "YES" | "OKAY" | "NO" | null;
  wouldReturn: "YES" | "MAYBE" | "NO" | null;
  message: string | null;
  seenAt: string | null;
  repliedAt: string | null;
  createdAt: string;
}

export interface AdminFeedbackData {
  total: number;
  unreadCount: number;
  enjoyedCounts: {
    YES: number;
    OKAY: number;
    NO: number;
  };
  returnCounts: {
    YES: number;
    MAYBE: number;
    NO: number;
  };
  items: AdminFeedbackItem[];
}

async function loadAdminFeedback(): Promise<{
  success: boolean;
  data?: AdminFeedbackData;
  error?: string;
}> {
  try {
    const [rows, aggregateRows] = await Promise.all([
      db
        .select({
          id: feedback.id,
          userId: feedback.userId,
          userName: feedback.userName,
          category: feedback.category,
          enjoyed: feedback.enjoyed,
          wouldReturn: feedback.wouldReturn,
          message: feedback.message,
          seenAt: feedback.seenAt,
          repliedAt: feedback.repliedAt,
          createdAt: feedback.createdAt,
        })
        .from(feedback)
        .orderBy(desc(feedback.createdAt))
        .limit(100),
      db
        .select({
          total: sql<number>`count(*)::int`,
          unreadCount: sql<number>`count(*) filter (where ${feedback.seenAt} is null)::int`,
          enjoyedYes: sql<number>`count(*) filter (where ${feedback.enjoyed} = 'YES')::int`,
          enjoyedOkay: sql<number>`count(*) filter (where ${feedback.enjoyed} = 'OKAY')::int`,
          enjoyedNo: sql<number>`count(*) filter (where ${feedback.enjoyed} = 'NO')::int`,
          returnYes: sql<number>`count(*) filter (where ${feedback.wouldReturn} = 'YES')::int`,
          returnMaybe: sql<number>`count(*) filter (where ${feedback.wouldReturn} = 'MAYBE')::int`,
          returnNo: sql<number>`count(*) filter (where ${feedback.wouldReturn} = 'NO')::int`,
        })
        .from(feedback),
    ]);

    const agg = aggregateRows[0];
    const items: AdminFeedbackItem[] = rows.map((row) => {
      const category: AdminFeedbackItem["category"] =
        row.category === "BUG" ||
        row.category === "IDEA" ||
        row.category === "OTHER"
          ? row.category
          : null;
      const enjoyed: AdminFeedbackItem["enjoyed"] =
        row.enjoyed === "YES" || row.enjoyed === "OKAY" || row.enjoyed === "NO"
          ? row.enjoyed
          : null;
      const wouldReturn: AdminFeedbackItem["wouldReturn"] =
        row.wouldReturn === "YES" ||
        row.wouldReturn === "MAYBE" ||
        row.wouldReturn === "NO"
          ? row.wouldReturn
          : null;
      return {
        id: row.id,
        userId: row.userId,
        userName: row.userName || "Guest",
        category,
        enjoyed,
        wouldReturn,
        message: row.message,
        seenAt: row.seenAt ? row.seenAt.toISOString() : null,
        repliedAt: row.repliedAt ? row.repliedAt.toISOString() : null,
        createdAt: row.createdAt.toISOString(),
      };
    });

    return {
      success: true,
      data: {
        total: Number(agg?.total ?? items.length),
        unreadCount: Number(agg?.unreadCount ?? 0),
        enjoyedCounts: {
          YES: Number(agg?.enjoyedYes ?? 0),
          OKAY: Number(agg?.enjoyedOkay ?? 0),
          NO: Number(agg?.enjoyedNo ?? 0),
        },
        returnCounts: {
          YES: Number(agg?.returnYes ?? 0),
          MAYBE: Number(agg?.returnMaybe ?? 0),
          NO: Number(agg?.returnNo ?? 0),
        },
        items,
      },
    };
  } catch (err) {
    unstable_rethrow(err);
    logger.warn({ err }, "Feedback table not ready or query failed");
    return {
      success: true,
      data: {
        total: 0,
        unreadCount: 0,
        enjoyedCounts: { YES: 0, OKAY: 0, NO: 0 },
        returnCounts: { YES: 0, MAYBE: 0, NO: 0 },
        items: [],
      },
    };
  }
}

export async function getAdminFeedbackAction(): Promise<{
  success: boolean;
  data?: AdminFeedbackData;
  error?: string;
}> {
  if (!(await requireAdminSession())) {
    return { success: false, error: "Forbidden" };
  }

  return loadAdminFeedback();
}

export async function getAdminInitialDataAction(): Promise<
  | { authorized: false }
  | {
      authorized: true;
      adminEmail: string;
      overview: Awaited<ReturnType<typeof loadAdminOverview>>;
      accounts: Awaited<ReturnType<typeof loadAdminAccounts>>;
      matches: Awaited<ReturnType<typeof loadAdminMatches>>;
      analytics: Awaited<ReturnType<typeof loadAdminAnalytics>>;
      feedback: Awaited<ReturnType<typeof loadAdminFeedback>>;
    }
> {
  const adminSession = await getAdminSession();
  if (!adminSession) {
    return { authorized: false };
  }

  const [overview, accounts, matches, analytics, feedbackData] =
    await Promise.all([
      loadAdminOverview(),
      loadAdminAccounts(),
      loadAdminMatches(),
      loadAdminAnalytics(),
      loadAdminFeedback(),
    ]);

  return {
    authorized: true,
    adminEmail: adminSession.user.email ?? "",
    overview,
    accounts,
    matches,
    analytics,
    feedback: feedbackData,
  };
}

const sendAdminNotificationSchema = z.object({
  userId: z.string().trim().min(1),
  title: z.string().trim().min(1).max(80),
  body: z.string().trim().min(1).max(400),
  actionUrl: z.string().trim().max(200).optional(),
  feedbackId: z.string().uuid().optional(),
});

export async function sendAdminNotificationAction(input: {
  userId: string;
  title: string;
  body: string;
  actionUrl?: string;
  feedbackId?: string;
}): Promise<{ success: boolean; error?: string }> {
  const adminSession = await getAdminSession();
  if (!adminSession) {
    return { success: false, error: "Forbidden" };
  }

  const parsed = sendAdminNotificationSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "Invalid notification payload" };
  }

  const safeActionUrl = sanitizeActionUrl(parsed.data.actionUrl);
  if (parsed.data.actionUrl && parsed.data.actionUrl.trim() && !safeActionUrl) {
    return {
      success: false,
      error: "Action URL must be a relative path starting with /",
    };
  }

  try {
    const result = await db.transaction(async (tx) => {
      const [recipient] = await tx
        .select({ id: user.id })
        .from(user)
        .where(eq(user.id, parsed.data.userId))
        .limit(1);

      if (!recipient) {
        return { ok: false as const, error: "User not found" };
      }

      await createUserNotification(
        {
          userId: recipient.id,
          type: "MESSAGE",
          title: parsed.data.title,
          body: parsed.data.body,
          actionUrl: safeActionUrl,
          meta: {
            sentBy: "admin",
            ...(parsed.data.feedbackId
              ? { feedbackId: parsed.data.feedbackId }
              : {}),
          },
        },
        tx,
      );

      if (parsed.data.feedbackId) {
        const now = new Date();
        await tx
          .update(feedback)
          .set({
            seenAt: sql`COALESCE(${feedback.seenAt}, ${now})`,
            repliedAt: now,
          })
          .where(eq(feedback.id, parsed.data.feedbackId));
      }

      return { ok: true as const };
    });

    if (!result.ok) {
      return { success: false, error: result.error };
    }

    logger.info(
      {
        adminEmail: adminSession.user.email,
        recipientUserId: parsed.data.userId,
        feedbackId: parsed.data.feedbackId ?? null,
      },
      "Admin sent message notification",
    );

    return { success: true };
  } catch (err) {
    unstable_rethrow(err);
    logger.error(
      { err, recipientUserId: parsed.data.userId },
      "Admin message notification failed",
    );
    return { success: false, error: "Failed to send notification" };
  }
}

const feedbackIdSchema = z.string().uuid();

export async function markAdminFeedbackReadAction(
  feedbackId: string,
): Promise<{ success: boolean; error?: string }> {
  const adminSession = await getAdminSession();
  if (!adminSession) {
    return { success: false, error: "Forbidden" };
  }

  const parsed = feedbackIdSchema.safeParse(feedbackId);
  if (!parsed.success) {
    return { success: false, error: "Invalid feedback id" };
  }

  try {
    await db
      .update(feedback)
      .set({ seenAt: new Date() })
      .where(and(eq(feedback.id, parsed.data), isNull(feedback.seenAt)));

    return { success: true };
  } catch (err) {
    unstable_rethrow(err);
    logger.error(
      { err, feedbackId: parsed.data },
      "Failed to mark feedback as read",
    );
    return { success: false, error: "Failed to mark feedback as read" };
  }
}

export async function markAllAdminFeedbackReadAction(): Promise<{
  success: boolean;
  error?: string;
}> {
  const adminSession = await getAdminSession();
  if (!adminSession) {
    return { success: false, error: "Forbidden" };
  }

  try {
    await db
      .update(feedback)
      .set({ seenAt: new Date() })
      .where(isNull(feedback.seenAt));

    return { success: true };
  } catch (err) {
    unstable_rethrow(err);
    logger.error({ err }, "Failed to mark all feedback as read");
    return { success: false, error: "Failed to mark all feedback as read" };
  }
}

export async function getAdminUserCareerStatsAction(
  targetUserId: string,
): Promise<{
  success: boolean;
  data?: UserCareerStats;
  error?: string;
}> {
  if (!(await requireAdminSession())) {
    return { success: false, error: "Forbidden" };
  }

  const parsed = z.string().trim().min(1).max(128).safeParse(targetUserId);
  if (!parsed.success) {
    return { success: false, error: "Invalid user ID" };
  }

  try {
    const stats = await getUserCareerStats(parsed.data);
    if (!stats) {
      return { success: false, error: "User not found" };
    }
    return { success: true, data: stats };
  } catch (err) {
    unstable_rethrow(err);
    logger.error({ err, targetUserId: parsed.data }, "Admin user career stats query failed");
    return { success: false, error: "Failed to load user stats" };
  }
}
