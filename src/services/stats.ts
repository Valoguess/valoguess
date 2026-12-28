import { count } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { db, game, user } from "@/db";

export interface PublicStats {
  totalUsers: number;
  totalGames: number;
}

export async function getPublicStats(): Promise<PublicStats | null> {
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
  } catch {
    return null;
  }
}
