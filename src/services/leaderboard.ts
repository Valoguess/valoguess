import { cacheLife, cacheTag } from "next/cache";
import { eq, sql } from "drizzle-orm";
import { db, game, gamePlayer, user } from "@/db";

export interface LeaderboardEntry {
  userId: string;
  name: string;
  username: string;
  image: string | null;
  banner: string | null;
  tagline: string | null;
  totalGames: number;
  totalWins: number;
  guessAgentGames: number;
  guessAgentWins: number;
  calloutsGames: number;
  calloutsWins: number;
  iglWins: number;
  operativeWins: number;
  weeklyGames: number;
  weeklyWins: number;
}

export interface LeaderboardSpotlight {
  id: "regular" | "igl" | "operative" | "weekly";
  title: string;
  statLabel: string;
  entry: LeaderboardEntry | null;
}

export interface LeaderboardData {
  regulars: LeaderboardEntry[];
  guessAgent: LeaderboardEntry[];
  callouts: LeaderboardEntry[];
  weekly: LeaderboardEntry[];
  spotlights: LeaderboardSpotlight[];
  totalTrackedPlayers: number;
}

function toInt(value: unknown): number {
  const num = Number(value ?? 0);
  return Number.isFinite(num) ? Math.trunc(num) : 0;
}

export async function getLeaderboardData(): Promise<LeaderboardData> {
  "use cache";
  cacheTag("leaderboard");
  cacheLife("minutes");

  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const rows = await db
    .select({
      userId: user.id,
      name: user.name,
      username: user.username,
      image: user.image,
      banner: user.banner,
      tagline: user.tagline,
      totalGames: sql<number>`count(*)`,
      totalWins: sql<number>`count(*) filter (where ${gamePlayer.outcome} = 'WIN')`,
      guessAgentGames: sql<number>`count(*) filter (where ${game.mode} = 'GUESS_AGENT')`,
      guessAgentWins: sql<number>`count(*) filter (where ${game.mode} = 'GUESS_AGENT' and ${gamePlayer.outcome} = 'WIN')`,
      calloutsGames: sql<number>`count(*) filter (where ${game.mode} = 'CALLOUTS')`,
      calloutsWins: sql<number>`count(*) filter (where ${game.mode} = 'CALLOUTS' and ${gamePlayer.outcome} = 'WIN')`,
      iglWins: sql<number>`count(*) filter (where ${game.mode} = 'CALLOUTS' and ${gamePlayer.outcome} = 'WIN' and ${gamePlayer.details}->>'role' = 'IGL')`,
      operativeWins: sql<number>`count(*) filter (where ${game.mode} = 'CALLOUTS' and ${gamePlayer.outcome} = 'WIN' and ${gamePlayer.details}->>'role' = 'OPERATIVE')`,
      weeklyGames: sql<number>`count(*) filter (where ${game.endedAt} >= ${weekAgo})`,
      weeklyWins: sql<number>`count(*) filter (where ${game.endedAt} >= ${weekAgo} and ${gamePlayer.outcome} = 'WIN')`,
    })
    .from(gamePlayer)
    .innerJoin(user, eq(gamePlayer.userId, user.id))
    .innerJoin(game, eq(gamePlayer.gameId, game.id))
    .where(sql`coalesce(${user.isAnonymous}, false) = false`)
    .groupBy(
      user.id,
      user.name,
      user.username,
      user.image,
      user.banner,
      user.tagline,
    );

  const entries: LeaderboardEntry[] = rows.map((row) => ({
    userId: row.userId,
    name: row.name,
    username: row.username,
    image: row.image ?? null,
    banner: row.banner ?? null,
    tagline: row.tagline ?? null,
    totalGames: toInt(row.totalGames),
    totalWins: toInt(row.totalWins),
    guessAgentGames: toInt(row.guessAgentGames),
    guessAgentWins: toInt(row.guessAgentWins),
    calloutsGames: toInt(row.calloutsGames),
    calloutsWins: toInt(row.calloutsWins),
    iglWins: toInt(row.iglWins),
    operativeWins: toInt(row.operativeWins),
    weeklyGames: toInt(row.weeklyGames),
    weeklyWins: toInt(row.weeklyWins),
  }));

  const regulars = [...entries]
    .sort((a, b) => b.totalGames - a.totalGames || b.totalWins - a.totalWins)
    .slice(0, 50);

  const guessAgent = entries
    .filter((e) => e.guessAgentGames > 0)
    .sort(
      (a, b) =>
        b.guessAgentGames - a.guessAgentGames ||
        b.guessAgentWins - a.guessAgentWins,
    )
    .slice(0, 50);

  const callouts = entries
    .filter((e) => e.calloutsGames > 0)
    .sort(
      (a, b) =>
        b.calloutsGames - a.calloutsGames || b.calloutsWins - a.calloutsWins,
    )
    .slice(0, 50);

  const weekly = entries
    .filter((e) => e.weeklyGames > 0)
    .sort(
      (a, b) => b.weeklyGames - a.weeklyGames || b.weeklyWins - a.weeklyWins,
    )
    .slice(0, 50);

  const topRegular = regulars[0] ?? null;
  const topIgl =
    [...entries]
      .filter((e) => e.iglWins > 0)
      .sort((a, b) => b.iglWins - a.iglWins || b.calloutsGames - a.calloutsGames)[0] ??
    null;
  const topOperative =
    [...entries]
      .filter((e) => e.operativeWins > 0)
      .sort(
        (a, b) =>
          b.operativeWins - a.operativeWins || b.calloutsGames - a.calloutsGames,
      )[0] ?? null;
  const topWeekly = weekly[0] ?? null;

  const spotlights: LeaderboardSpotlight[] = [
    {
      id: "regular",
      title: "Table Regular",
      statLabel: topRegular
        ? `${topRegular.totalGames} ${topRegular.totalGames === 1 ? "game" : "games"}`
        : "Up for grabs",
      entry: topRegular,
    },
    {
      id: "igl",
      title: "Mastermind IGL",
      statLabel: topIgl
        ? `${topIgl.iglWins} IGL ${topIgl.iglWins === 1 ? "win" : "wins"}`
        : "Up for grabs",
      entry: topIgl,
    },
    {
      id: "operative",
      title: "Clutch Operative",
      statLabel: topOperative
        ? `${topOperative.operativeWins} Op ${topOperative.operativeWins === 1 ? "win" : "wins"}`
        : "Up for grabs",
      entry: topOperative,
    },
    {
      id: "weekly",
      title: "Hot Hand (7d)",
      statLabel: topWeekly
        ? `${topWeekly.weeklyGames} this week`
        : "Up for grabs",
      entry: topWeekly,
    },
  ];

  return {
    regulars,
    guessAgent,
    callouts,
    weekly,
    spotlights,
    totalTrackedPlayers: entries.length,
  };
}

export async function getGuestLeaderboardEntry(
  userId: string,
): Promise<LeaderboardEntry | null> {
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const [row] = await db
    .select({
      userId: user.id,
      name: user.name,
      username: user.username,
      image: user.image,
      banner: user.banner,
      tagline: user.tagline,
      totalGames: sql<number>`count(*)`,
      totalWins: sql<number>`count(*) filter (where ${gamePlayer.outcome} = 'WIN')`,
      guessAgentGames: sql<number>`count(*) filter (where ${game.mode} = 'GUESS_AGENT')`,
      guessAgentWins: sql<number>`count(*) filter (where ${game.mode} = 'GUESS_AGENT' and ${gamePlayer.outcome} = 'WIN')`,
      calloutsGames: sql<number>`count(*) filter (where ${game.mode} = 'CALLOUTS')`,
      calloutsWins: sql<number>`count(*) filter (where ${game.mode} = 'CALLOUTS' and ${gamePlayer.outcome} = 'WIN')`,
      iglWins: sql<number>`count(*) filter (where ${game.mode} = 'CALLOUTS' and ${gamePlayer.outcome} = 'WIN' and ${gamePlayer.details}->>'role' = 'IGL')`,
      operativeWins: sql<number>`count(*) filter (where ${game.mode} = 'CALLOUTS' and ${gamePlayer.outcome} = 'WIN' and ${gamePlayer.details}->>'role' = 'OPERATIVE')`,
      weeklyGames: sql<number>`count(*) filter (where ${game.endedAt} >= ${weekAgo})`,
      weeklyWins: sql<number>`count(*) filter (where ${game.endedAt} >= ${weekAgo} and ${gamePlayer.outcome} = 'WIN')`,
    })
    .from(gamePlayer)
    .innerJoin(user, eq(gamePlayer.userId, user.id))
    .innerJoin(game, eq(gamePlayer.gameId, game.id))
    .where(eq(user.id, userId))
    .groupBy(
      user.id,
      user.name,
      user.username,
      user.image,
      user.banner,
      user.tagline,
    )
    .limit(1);

  if (!row) return null;

  const totalGames = toInt(row.totalGames);
  if (totalGames <= 0) return null;

  return {
    userId: row.userId,
    name: row.name,
    username: row.username,
    image: row.image ?? null,
    banner: row.banner ?? null,
    tagline: row.tagline ?? null,
    totalGames,
    totalWins: toInt(row.totalWins),
    guessAgentGames: toInt(row.guessAgentGames),
    guessAgentWins: toInt(row.guessAgentWins),
    calloutsGames: toInt(row.calloutsGames),
    calloutsWins: toInt(row.calloutsWins),
    iglWins: toInt(row.iglWins),
    operativeWins: toInt(row.operativeWins),
    weeklyGames: toInt(row.weeklyGames),
    weeklyWins: toInt(row.weeklyWins),
  };
}
