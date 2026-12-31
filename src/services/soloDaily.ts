import { cacheLife, cacheTag } from "next/cache";
import { and, asc, desc, eq, ne, sql } from "drizzle-orm";
import { db, soloDailyAttempt, user } from "@/db";
import {
  createInitialCasefileState,
} from "@/lib/solo/casefile";
import {
  createInitialImposterState,
} from "@/lib/solo/imposter";
import { computeSoloStreakStats } from "@/lib/solo/streaks";
import type {
  SoloAttemptStatus,
  SoloCommunityStats,
  SoloLeaderboardEntry,
  SoloMode,
  SoloStreakStats,
} from "@/lib/solo/types";

export type SoloAttemptRow = typeof soloDailyAttempt.$inferSelect;

export async function getOrCreateDailyAttempt(
  userId: string,
  mode: SoloMode,
  dateKey: string,
): Promise<SoloAttemptRow> {
  const [existing] = await db
    .select()
    .from(soloDailyAttempt)
    .where(
      and(
        eq(soloDailyAttempt.userId, userId),
        eq(soloDailyAttempt.mode, mode),
        eq(soloDailyAttempt.dateKey, dateKey),
      ),
    )
    .limit(1);

  if (existing) {
    return existing;
  }

  const initialState = (
    mode === "DAILY_CASEFILE"
      ? createInitialCasefileState()
      : createInitialImposterState()
  ) as unknown as Record<string, unknown>;

  await db
    .insert(soloDailyAttempt)
    .values({
      userId,
      mode,
      dateKey,
      status: "IN_PROGRESS",
      score: 0,
      attemptsUsed: 0,
      state: initialState,
    })
    .onConflictDoNothing({
      target: [
        soloDailyAttempt.userId,
        soloDailyAttempt.mode,
        soloDailyAttempt.dateKey,
      ],
    });

  const [created] = await db
    .select()
    .from(soloDailyAttempt)
    .where(
      and(
        eq(soloDailyAttempt.userId, userId),
        eq(soloDailyAttempt.mode, mode),
        eq(soloDailyAttempt.dateKey, dateKey),
      ),
    )
    .limit(1);

  if (!created) {
    throw new Error("Failed to load or initialize daily solo attempt");
  }

  return created;
}

export async function getExistingDailyAttempt(
  userId: string,
  mode: SoloMode,
  dateKey: string,
): Promise<SoloAttemptRow | null> {
  const [existing] = await db
    .select()
    .from(soloDailyAttempt)
    .where(
      and(
        eq(soloDailyAttempt.userId, userId),
        eq(soloDailyAttempt.mode, mode),
        eq(soloDailyAttempt.dateKey, dateKey),
      ),
    )
    .limit(1);

  return existing ?? null;
}

export async function getUserSoloStreakStats(
  userId: string,
  mode: SoloMode,
  todayDateKey: string,
): Promise<SoloStreakStats> {
  const rows = await db
    .select({
      dateKey: soloDailyAttempt.dateKey,
      status: soloDailyAttempt.status,
      score: soloDailyAttempt.score,
    })
    .from(soloDailyAttempt)
    .where(
      and(
        eq(soloDailyAttempt.userId, userId),
        eq(soloDailyAttempt.mode, mode),
        ne(soloDailyAttempt.status, "IN_PROGRESS"),
      ),
    );

  return computeSoloStreakStats(
    rows.map((row) => ({
      dateKey: row.dateKey,
      status: row.status as SoloAttemptStatus,
      score: row.score,
    })),
    todayDateKey,
  );
}

export async function getDailyCommunityStats(
  mode: SoloMode,
  dateKey: string,
): Promise<SoloCommunityStats> {
  "use cache";
  cacheTag("solo-daily-stats");
  cacheLife("minutes");

  const [row] = await db
    .select({
      totalPlayers: sql<number>`count(*)`,
      totalWon: sql<number>`count(*) filter (where ${soloDailyAttempt.status} = 'WON')`,
      avgScore: sql<number | null>`avg(${soloDailyAttempt.score})`,
    })
    .from(soloDailyAttempt)
    .where(
      and(
        eq(soloDailyAttempt.mode, mode),
        eq(soloDailyAttempt.dateKey, dateKey),
        ne(soloDailyAttempt.status, "IN_PROGRESS"),
      ),
    );

  const totalPlayers = Number(row?.totalPlayers ?? 0);
  const totalWon = Number(row?.totalWon ?? 0);
  const avgRaw = row?.avgScore;

  return {
    totalPlayers,
    totalWon,
    solveRatePct:
      totalPlayers > 0 ? Math.round((totalWon / totalPlayers) * 100) : 0,
    avgScore:
      avgRaw != null && Number.isFinite(Number(avgRaw))
        ? Math.round(Number(avgRaw))
        : 0,
  };
}

export async function getDailyLeaderboard(
  mode: SoloMode,
  dateKey: string,
  limit = 25,
): Promise<SoloLeaderboardEntry[]> {
  "use cache";
  cacheTag("solo-daily-leaderboard");
  cacheLife("minutes");

  const safeLimit = Number.isFinite(limit)
    ? Math.min(50, Math.max(1, Math.trunc(limit)))
    : 25;

  const rows = await db
    .select({
      userId: user.id,
      name: user.name,
      username: user.username,
      image: user.image,
      banner: user.banner,
      tagline: user.tagline,
      status: soloDailyAttempt.status,
      score: soloDailyAttempt.score,
      attemptsUsed: soloDailyAttempt.attemptsUsed,
      completedAt: soloDailyAttempt.completedAt,
    })
    .from(soloDailyAttempt)
    .innerJoin(user, eq(soloDailyAttempt.userId, user.id))
    .where(
      and(
        eq(soloDailyAttempt.mode, mode),
        eq(soloDailyAttempt.dateKey, dateKey),
        ne(soloDailyAttempt.status, "IN_PROGRESS"),
        sql`coalesce(${user.isAnonymous}, false) = false`,
      ),
    )
    .orderBy(
      desc(soloDailyAttempt.score),
      asc(soloDailyAttempt.attemptsUsed),
      asc(soloDailyAttempt.completedAt),
    )
    .limit(safeLimit);

  return rows.map((row) => ({
    userId: row.userId,
    name: row.name,
    username: row.username,
    image: row.image ?? null,
    banner: row.banner ?? null,
    tagline: row.tagline ?? null,
    status: row.status as SoloAttemptStatus,
    score: row.score,
    attemptsUsed: row.attemptsUsed,
    completedAt: row.completedAt ? row.completedAt.toISOString() : null,
  }));
}

export interface GuestDailyLeaderboardData {
  casefile: SoloLeaderboardEntry | null;
  imposter: SoloLeaderboardEntry | null;
}

export async function getGuestDailyEntries(
  userId: string,
  dateKey: string,
): Promise<GuestDailyLeaderboardData> {
  const rows = await db
    .select({
      userId: user.id,
      name: user.name,
      username: user.username,
      image: user.image,
      banner: user.banner,
      tagline: user.tagline,
      mode: soloDailyAttempt.mode,
      status: soloDailyAttempt.status,
      score: soloDailyAttempt.score,
      attemptsUsed: soloDailyAttempt.attemptsUsed,
      completedAt: soloDailyAttempt.completedAt,
    })
    .from(soloDailyAttempt)
    .innerJoin(user, eq(soloDailyAttempt.userId, user.id))
    .where(
      and(
        eq(soloDailyAttempt.userId, userId),
        eq(soloDailyAttempt.dateKey, dateKey),
        ne(soloDailyAttempt.status, "IN_PROGRESS"),
      ),
    );

  let casefile: SoloLeaderboardEntry | null = null;
  let imposter: SoloLeaderboardEntry | null = null;

  for (const row of rows) {
    const entry: SoloLeaderboardEntry = {
      userId: row.userId,
      name: row.name,
      username: row.username,
      image: row.image ?? null,
      banner: row.banner ?? null,
      tagline: row.tagline ?? null,
      status: row.status as SoloAttemptStatus,
      score: row.score,
      attemptsUsed: row.attemptsUsed,
      completedAt: row.completedAt ? row.completedAt.toISOString() : null,
    };

    if (row.mode === "DAILY_CASEFILE") {
      casefile = entry;
    } else if (row.mode === "DAILY_IMPOSTER") {
      imposter = entry;
    }
  }

  return { casefile, imposter };
}
