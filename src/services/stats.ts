import { count } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { db, game, user } from "@/db";
import { logger } from "@/lib/logger";

export interface PublicStats {
  totalUsers: number;
  totalGames: number;
}

export async function getPublicStats(): Promise<PublicStats> {
  "use cache";
  cacheTag("public-stats");
  cacheLife("minutes");

  try {
    const [usersRow, gamesRow] = await Promise.all([
      db.select({ count: count() }).from(user),
      db.select({ count: count() }).from(game),
    ]);

    return {
      totalUsers: Number(usersRow[0]?.count ?? 0),
      totalGames: Number(gamesRow[0]?.count ?? 0),
    };
  } catch (err) {
    logger.error({ err }, "Failed to fetch public stats");
    throw err;
  }
}
