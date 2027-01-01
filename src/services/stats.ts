import { count, eq, sql } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import {
  db,
  game,
  gamePlayer,
  soloDailyAttempt,
  soloEndlessRun,
  user,
} from "@/db";
import { logger } from "@/lib/logger";
import {
  LEGACY_SOLO_DURATION_CAP_SEC,
  MULTIPLAYER_DURATION_CAP_SEC,
  SOLO_ENDLESS_QUALIFYING_ROUNDS,
} from "@/lib/stats/userStats";

export interface PublicStats {
  totalUsers: number;
  totalGames: number;
  totalPartyMatches: number;
  totalSoloGames: number;
  totalPlaytimeSec: number;
}

export async function getPublicStats(): Promise<PublicStats> {
  "use cache";
  cacheTag("public-stats");
  cacheLife("minutes");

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

  try {
    const [
      usersRow,
      gamesRow,
      partyPlaytimeRow,
      endlessStatsRow,
      dailyStatsRow,
    ] = await Promise.all([
      db.select({ count: count() }).from(user),
      db.select({ count: count() }).from(game),
      db
        .select({
          playtimeSec: sql<number>`COALESCE(SUM(${mpDurationExpr}), 0)`,
        })
        .from(gamePlayer)
        .innerJoin(game, eq(gamePlayer.gameId, game.id)),
      db
        .select({
          qualifying: sql<number>`COUNT(*) FILTER (WHERE ${soloEndlessRun.status} = 'FINISHED' OR ${soloEndlessRun.roundsCleared} >= ${SOLO_ENDLESS_QUALIFYING_ROUNDS})`,
          playtimeSec: sql<number>`COALESCE(SUM(${endlessDurationExpr}), 0)`,
        })
        .from(soloEndlessRun),
      db
        .select({
          qualifying: sql<number>`COUNT(*) FILTER (WHERE ${soloDailyAttempt.status} != 'IN_PROGRESS')`,
          playtimeSec: sql<number>`COALESCE(SUM(${dailyDurationExpr}), 0)`,
        })
        .from(soloDailyAttempt),
    ]);

    const totalUsers = Number(usersRow[0]?.count ?? 0);
    const totalPartyMatches = Number(gamesRow[0]?.count ?? 0);
    const endlessQualifying = Number(endlessStatsRow[0]?.qualifying ?? 0);
    const dailyQualifying = Number(dailyStatsRow[0]?.qualifying ?? 0);
    const totalSoloGames = endlessQualifying + dailyQualifying;
    const totalPlaytimeSec = Math.round(
      Number(partyPlaytimeRow[0]?.playtimeSec ?? 0) +
        Number(endlessStatsRow[0]?.playtimeSec ?? 0) +
        Number(dailyStatsRow[0]?.playtimeSec ?? 0),
    );

    return {
      totalUsers,
      totalGames: totalPartyMatches + totalSoloGames,
      totalPartyMatches,
      totalSoloGames,
      totalPlaytimeSec,
    };
  } catch (err) {
    logger.error({ err }, "Failed to fetch public stats");
    throw err;
  }
}
