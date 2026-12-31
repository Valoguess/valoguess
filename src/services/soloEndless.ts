import { randomBytes } from "node:crypto";
import { cacheLife, cacheTag } from "next/cache";
import { and, desc, eq, gt, ne, sql } from "drizzle-orm";
import { db, soloEndlessRun, user } from "@/db";
import { createInitialEndlessImposterState } from "@/lib/solo/endlessImposter";
import type {
  EndlessLeaderboardEntry,
  EndlessPersonalBest,
} from "@/lib/solo/types";

export const IMPOSTER_ENDLESS_MODE = "IMPOSTER_ENDLESS";

export type SoloEndlessRunRow = typeof soloEndlessRun.$inferSelect;

export async function getActiveEndlessRun(
  userId: string,
): Promise<SoloEndlessRunRow | null> {
  const [row] = await db
    .select()
    .from(soloEndlessRun)
    .where(
      and(
        eq(soloEndlessRun.userId, userId),
        eq(soloEndlessRun.mode, IMPOSTER_ENDLESS_MODE),
        eq(soloEndlessRun.status, "IN_PROGRESS"),
      ),
    )
    .orderBy(desc(soloEndlessRun.startedAt))
    .limit(1);

  return row ?? null;
}

export async function startNewEndlessRun(
  userId: string,
): Promise<SoloEndlessRunRow> {
  const now = new Date();
  await db
    .update(soloEndlessRun)
    .set({
      status: "FINISHED",
      completedAt: now,
    })
    .where(
      and(
        eq(soloEndlessRun.userId, userId),
        eq(soloEndlessRun.mode, IMPOSTER_ENDLESS_MODE),
        eq(soloEndlessRun.status, "IN_PROGRESS"),
      ),
    );

  const seed = randomBytes(12).toString("hex");
  const initialState =
    createInitialEndlessImposterState() as unknown as Record<string, unknown>;

  const [created] = await db
    .insert(soloEndlessRun)
    .values({
      userId,
      mode: IMPOSTER_ENDLESS_MODE,
      status: "IN_PROGRESS",
      seed,
      roundsCleared: 0,
      score: 0,
      bestCombo: 0,
      state: initialState,
    })
    .returning();

  if (!created) {
    throw new Error("Failed to start endless imposter run");
  }

  return created;
}

export async function getUserEndlessPersonalBest(
  userId: string,
): Promise<EndlessPersonalBest> {
  const [agg] = await db
    .select({
      bestScore: sql<number>`coalesce(max(${soloEndlessRun.score}), 0)::int`,
      bestRounds: sql<number>`coalesce(max(${soloEndlessRun.roundsCleared}), 0)::int`,
      bestCombo: sql<number>`coalesce(max(${soloEndlessRun.bestCombo}), 0)::int`,
      totalRuns: sql<number>`count(*)::int`,
    })
    .from(soloEndlessRun)
    .where(
      and(
        eq(soloEndlessRun.userId, userId),
        eq(soloEndlessRun.mode, IMPOSTER_ENDLESS_MODE),
      ),
    );

  return {
    bestScore: agg?.bestScore ?? 0,
    bestRounds: agg?.bestRounds ?? 0,
    bestCombo: agg?.bestCombo ?? 0,
    totalRuns: agg?.totalRuns ?? 0,
  };
}

export async function getEndlessLeaderboard(
  limit = 25,
): Promise<EndlessLeaderboardEntry[]> {
  "use cache";
  cacheLife({ revalidate: 60, expire: 300 });
  cacheTag("solo-endless-leaderboard");

  const safeLimit = Math.max(1, Math.min(limit, 100));

  const rows = await db
    .select({
      userId: user.id,
      name: user.name,
      username: user.username,
      image: user.image,
      banner: user.banner,
      tagline: user.tagline,
      score: soloEndlessRun.score,
      roundsCleared: soloEndlessRun.roundsCleared,
      bestCombo: soloEndlessRun.bestCombo,
      completedAt: soloEndlessRun.completedAt,
    })
    .from(soloEndlessRun)
    .innerJoin(user, eq(user.id, soloEndlessRun.userId))
    .where(
      and(
        eq(soloEndlessRun.mode, IMPOSTER_ENDLESS_MODE),
        gt(soloEndlessRun.roundsCleared, 0),
        ne(user.isAnonymous, true),
      ),
    )
    .orderBy(
      desc(soloEndlessRun.score),
      desc(soloEndlessRun.roundsCleared),
      desc(soloEndlessRun.bestCombo),
    )
    .limit(safeLimit * 6);

  const seen = new Set<string>();
  const deduped: EndlessLeaderboardEntry[] = [];

  for (const row of rows) {
    if (seen.has(row.userId)) continue;
    seen.add(row.userId);
    deduped.push({
      userId: row.userId,
      name: row.name,
      username: row.username ?? "player",
      image: row.image,
      banner: row.banner,
      tagline: row.tagline,
      score: row.score,
      roundsCleared: row.roundsCleared,
      bestCombo: row.bestCombo,
      completedAt: row.completedAt ? row.completedAt.toISOString() : null,
    });
    if (deduped.length >= safeLimit) break;
  }

  return deduped;
}
