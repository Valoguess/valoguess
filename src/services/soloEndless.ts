import { randomBytes } from "node:crypto";
import { cacheLife, cacheTag } from "next/cache";
import { and, desc, eq, gt, ne, sql } from "drizzle-orm";
import { db, soloEndlessRun, user } from "@/db";
import { createInitialEndlessImposterState } from "@/lib/solo/endlessImposter";
import { createInitialMapCalloutsState } from "@/lib/solo/mapCallouts";
import { createInitialAbilityBlitzState } from "@/lib/solo/abilityBlitz";
import { createInitialKillOrTagState } from "@/lib/solo/killOrTag";
import type {
  EndlessLeaderboardEntry,
  EndlessOverallLeaderboardEntry,
  EndlessPersonalBest,
  EndlessSoloMode,
} from "@/lib/solo/types";

export const IMPOSTER_ENDLESS_MODE: EndlessSoloMode = "IMPOSTER_ENDLESS";

export type SoloEndlessRunRow = typeof soloEndlessRun.$inferSelect;

function buildInitialStateForMode(
  mode: EndlessSoloMode,
): Record<string, unknown> {
  if (mode === "MAP_CALLOUTS") {
    return createInitialMapCalloutsState() as unknown as Record<string, unknown>;
  }
  if (mode === "ABILITY_BLITZ") {
    return createInitialAbilityBlitzState() as unknown as Record<string, unknown>;
  }
  if (mode === "KILL_OR_TAG") {
    return createInitialKillOrTagState() as unknown as Record<string, unknown>;
  }
  return createInitialEndlessImposterState() as unknown as Record<string, unknown>;
}

export async function getActiveEndlessRun(
  userId: string,
  mode: EndlessSoloMode = IMPOSTER_ENDLESS_MODE,
): Promise<SoloEndlessRunRow | null> {
  const [row] = await db
    .select()
    .from(soloEndlessRun)
    .where(
      and(
        eq(soloEndlessRun.userId, userId),
        eq(soloEndlessRun.mode, mode),
        eq(soloEndlessRun.status, "IN_PROGRESS"),
      ),
    )
    .orderBy(desc(soloEndlessRun.startedAt))
    .limit(1);

  return row ?? null;
}

export async function getOrCreateActiveEndlessRun(
  userId: string,
  mode: EndlessSoloMode = IMPOSTER_ENDLESS_MODE,
): Promise<SoloEndlessRunRow> {
  return db.transaction(async (tx) => {
    await tx.execute(
      sql`SELECT pg_advisory_xact_lock(hashtext(${`${userId}:${mode}`}))`,
    );

    const [existing] = await tx
      .select()
      .from(soloEndlessRun)
      .where(
        and(
          eq(soloEndlessRun.userId, userId),
          eq(soloEndlessRun.mode, mode),
          eq(soloEndlessRun.status, "IN_PROGRESS"),
        ),
      )
      .orderBy(desc(soloEndlessRun.startedAt))
      .limit(1);

    if (existing) {
      return existing;
    }

    const seed = randomBytes(12).toString("hex");
    const resolvedState = buildInitialStateForMode(mode);

    const [created] = await tx
      .insert(soloEndlessRun)
      .values({
        userId,
        mode,
        status: "IN_PROGRESS",
        seed,
        roundsCleared: 0,
        score: 0,
        bestCombo: 0,
        state: resolvedState,
      })
      .returning();

    if (!created) {
      throw new Error(`Failed to initialize endless run for mode ${mode}`);
    }

    return created;
  });
}

export async function startNewEndlessRun(
  userId: string,
  mode: EndlessSoloMode = IMPOSTER_ENDLESS_MODE,
  initialState?: Record<string, unknown>,
): Promise<SoloEndlessRunRow> {
  return db.transaction(async (tx) => {
    await tx.execute(
      sql`SELECT pg_advisory_xact_lock(hashtext(${`${userId}:${mode}`}))`,
    );

    const now = new Date();
    await tx
      .update(soloEndlessRun)
      .set({
        status: "FINISHED",
        completedAt: now,
      })
      .where(
        and(
          eq(soloEndlessRun.userId, userId),
          eq(soloEndlessRun.mode, mode),
          eq(soloEndlessRun.status, "IN_PROGRESS"),
        ),
      );

    const seed = randomBytes(12).toString("hex");
    const resolvedState = initialState ?? buildInitialStateForMode(mode);

    const [created] = await tx
      .insert(soloEndlessRun)
      .values({
        userId,
        mode,
        status: "IN_PROGRESS",
        seed,
        roundsCleared: 0,
        score: 0,
        bestCombo: 0,
        state: resolvedState,
      })
      .returning();

    if (!created) {
      throw new Error(`Failed to start endless run for mode ${mode}`);
    }

    return created;
  });
}

export async function getUserEndlessPersonalBest(
  userId: string,
  mode: EndlessSoloMode = IMPOSTER_ENDLESS_MODE,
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
        eq(soloEndlessRun.mode, mode),
      ),
    );

  return {
    bestScore: agg?.bestScore ?? 0,
    bestRounds: agg?.bestRounds ?? 0,
    bestCombo: agg?.bestCombo ?? 0,
    totalRuns: agg?.totalRuns ?? 0,
  };
}

export async function getAllUserEndlessPersonalBests(
  userId: string,
): Promise<Record<EndlessSoloMode, EndlessPersonalBest>> {
  const [imposter, mapCallouts, abilityBlitz, killOrTag] = await Promise.all([
    getUserEndlessPersonalBest(userId, "IMPOSTER_ENDLESS"),
    getUserEndlessPersonalBest(userId, "MAP_CALLOUTS"),
    getUserEndlessPersonalBest(userId, "ABILITY_BLITZ"),
    getUserEndlessPersonalBest(userId, "KILL_OR_TAG"),
  ]);

  return {
    IMPOSTER_ENDLESS: imposter,
    MAP_CALLOUTS: mapCallouts,
    ABILITY_BLITZ: abilityBlitz,
    KILL_OR_TAG: killOrTag,
  };
}

export async function getEndlessLeaderboard(
  limit = 25,
  mode: EndlessSoloMode = IMPOSTER_ENDLESS_MODE,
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
        eq(soloEndlessRun.mode, mode),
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

const VALID_ENDLESS_MODES = new Set<EndlessSoloMode>([
  "IMPOSTER_ENDLESS",
  "MAP_CALLOUTS",
  "ABILITY_BLITZ",
  "KILL_OR_TAG",
]);

export async function getEndlessOverallLeaderboard(
  limit = 25,
): Promise<EndlessOverallLeaderboardEntry[]> {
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
      mode: soloEndlessRun.mode,
      bestRounds: sql<number>`max(${soloEndlessRun.roundsCleared})::int`,
      bestScore: sql<number>`max(${soloEndlessRun.score})::int`,
    })
    .from(soloEndlessRun)
    .innerJoin(user, eq(user.id, soloEndlessRun.userId))
    .where(
      and(
        gt(soloEndlessRun.roundsCleared, 0),
        ne(user.isAnonymous, true),
      ),
    )
    .groupBy(
      user.id,
      user.name,
      user.username,
      user.image,
      user.banner,
      user.tagline,
      soloEndlessRun.mode,
    );

  const byUser = new Map<string, EndlessOverallLeaderboardEntry>();

  for (const row of rows) {
    if (!VALID_ENDLESS_MODES.has(row.mode as EndlessSoloMode)) {
      continue;
    }
    const mode = row.mode as EndlessSoloMode;
    const rounds = Number(row.bestRounds ?? 0);
    const score = Number(row.bestScore ?? 0);
    if (rounds <= 0) continue;

    let entry = byUser.get(row.userId);
    if (!entry) {
      entry = {
        userId: row.userId,
        name: row.name,
        username: row.username,
        image: row.image ?? null,
        banner: row.banner ?? null,
        tagline: row.tagline ?? null,
        totalBestRounds: 0,
        totalBestScore: 0,
        modesPlayed: 0,
        modeRounds: {
          IMPOSTER_ENDLESS: 0,
          MAP_CALLOUTS: 0,
          ABILITY_BLITZ: 0,
          KILL_OR_TAG: 0,
        },
      };
      byUser.set(row.userId, entry);
    }

    entry.modeRounds[mode] = rounds;
    entry.totalBestRounds += rounds;
    entry.totalBestScore += score;
    entry.modesPlayed += 1;
  }

  return Array.from(byUser.values())
    .sort(
      (a, b) =>
        b.totalBestRounds - a.totalBestRounds ||
        b.modesPlayed - a.modesPlayed ||
        b.totalBestScore - a.totalBestScore,
    )
    .slice(0, safeLimit);
}

export interface GuestEndlessLeaderboardData {
  overall: EndlessOverallLeaderboardEntry | null;
  byMode: Partial<Record<EndlessSoloMode, EndlessLeaderboardEntry>>;
}

export async function getGuestEndlessEntries(
  userId: string,
): Promise<GuestEndlessLeaderboardData> {
  const rows = await db
    .select({
      userId: user.id,
      name: user.name,
      username: user.username,
      image: user.image,
      banner: user.banner,
      tagline: user.tagline,
      mode: soloEndlessRun.mode,
      score: soloEndlessRun.score,
      roundsCleared: soloEndlessRun.roundsCleared,
      bestCombo: soloEndlessRun.bestCombo,
      completedAt: soloEndlessRun.completedAt,
    })
    .from(soloEndlessRun)
    .innerJoin(user, eq(user.id, soloEndlessRun.userId))
    .where(
      and(
        eq(soloEndlessRun.userId, userId),
        gt(soloEndlessRun.roundsCleared, 0),
      ),
    )
    .orderBy(
      desc(soloEndlessRun.score),
      desc(soloEndlessRun.roundsCleared),
      desc(soloEndlessRun.bestCombo),
    );

  const byMode: Partial<Record<EndlessSoloMode, EndlessLeaderboardEntry>> = {};
  const maxRoundsByMode: Record<EndlessSoloMode, number> = {
    IMPOSTER_ENDLESS: 0,
    MAP_CALLOUTS: 0,
    ABILITY_BLITZ: 0,
    KILL_OR_TAG: 0,
  };
  const maxScoreByMode: Record<EndlessSoloMode, number> = {
    IMPOSTER_ENDLESS: 0,
    MAP_CALLOUTS: 0,
    ABILITY_BLITZ: 0,
    KILL_OR_TAG: 0,
  };

  let profile: {
    userId: string;
    name: string;
    username: string;
    image: string | null;
    banner: string | null;
    tagline: string | null;
  } | null = null;

  for (const row of rows) {
    if (!VALID_ENDLESS_MODES.has(row.mode as EndlessSoloMode)) {
      continue;
    }
    const mode = row.mode as EndlessSoloMode;
    if (!profile) {
      profile = {
        userId: row.userId,
        name: row.name,
        username: row.username,
        image: row.image ?? null,
        banner: row.banner ?? null,
        tagline: row.tagline ?? null,
      };
    }

    if (!byMode[mode]) {
      byMode[mode] = {
        userId: row.userId,
        name: row.name,
        username: row.username,
        image: row.image ?? null,
        banner: row.banner ?? null,
        tagline: row.tagline ?? null,
        score: row.score,
        roundsCleared: row.roundsCleared,
        bestCombo: row.bestCombo,
        completedAt: row.completedAt ? row.completedAt.toISOString() : null,
      };
    }

    maxRoundsByMode[mode] = Math.max(maxRoundsByMode[mode], row.roundsCleared);
    maxScoreByMode[mode] = Math.max(maxScoreByMode[mode], row.score);
  }

  if (!profile) {
    return { overall: null, byMode: {} };
  }

  let totalBestRounds = 0;
  let totalBestScore = 0;
  let modesPlayed = 0;

  for (const mode of VALID_ENDLESS_MODES) {
    if (maxRoundsByMode[mode] > 0) {
      totalBestRounds += maxRoundsByMode[mode];
      totalBestScore += maxScoreByMode[mode];
      modesPlayed += 1;
    }
  }

  return {
    overall:
      totalBestRounds > 0
        ? {
            ...profile,
            totalBestRounds,
            totalBestScore,
            modesPlayed,
            modeRounds: maxRoundsByMode,
          }
        : null,
    byMode,
  };
}
