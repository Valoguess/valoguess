import type { LeaderboardEntry } from "@/services/leaderboard";
import type {
  EndlessLeaderboardEntry,
  EndlessOverallLeaderboardEntry,
  SoloLeaderboardEntry,
} from "@/lib/solo/types";

export type LeaderboardTabId = "regulars" | "guessAgent" | "callouts" | "weekly";

export interface ProjectedRank {
  rank: number;
  insertIndex: number;
  gamesToNextRank: number | null;
  nextRank: number | null;
}

export interface GenericProjectedRank {
  rank: number;
  insertIndex: number;
  gapToNext: number | null;
  nextRank: number | null;
}

export function getTabMetric(
  entry: LeaderboardEntry,
  tab: LeaderboardTabId,
): { primary: number; secondary: number } {
  switch (tab) {
    case "guessAgent":
      return { primary: entry.guessAgentGames, secondary: entry.guessAgentWins };
    case "callouts":
      return { primary: entry.calloutsGames, secondary: entry.calloutsWins };
    case "weekly":
      return { primary: entry.weeklyGames, secondary: entry.weeklyWins };
    default:
      return { primary: entry.totalGames, secondary: entry.totalWins };
  }
}

export function computeProjectedRank(
  rows: LeaderboardEntry[],
  guestEntry: LeaderboardEntry | null,
  tab: LeaderboardTabId,
): ProjectedRank | null {
  if (!guestEntry) return null;

  const guestMetric = getTabMetric(guestEntry, tab);
  if (guestMetric.primary <= 0) return null;

  let insertIndex = rows.length;
  for (let i = 0; i < rows.length; i++) {
    const rowMetric = getTabMetric(rows[i]!, tab);
    if (
      guestMetric.primary > rowMetric.primary ||
      (guestMetric.primary === rowMetric.primary &&
        guestMetric.secondary >= rowMetric.secondary)
    ) {
      insertIndex = i;
      break;
    }
  }

  if (insertIndex === 0) {
    return {
      rank: 1,
      insertIndex: 0,
      gamesToNextRank: null,
      nextRank: null,
    };
  }

  const prevMetric = getTabMetric(rows[insertIndex - 1]!, tab);
  const gap = Math.max(1, prevMetric.primary - guestMetric.primary);

  return {
    rank: insertIndex + 1,
    insertIndex,
    gamesToNextRank: gap,
    nextRank: insertIndex,
  };
}

export function computeEndlessModeProjectedRank(
  rows: EndlessLeaderboardEntry[],
  guest: EndlessLeaderboardEntry | null,
): GenericProjectedRank | null {
  if (!guest || guest.roundsCleared <= 0) return null;

  let insertIndex = rows.length;
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i]!;
    if (
      guest.score > row.score ||
      (guest.score === row.score && guest.roundsCleared > row.roundsCleared) ||
      (guest.score === row.score &&
        guest.roundsCleared === row.roundsCleared &&
        guest.bestCombo >= row.bestCombo)
    ) {
      insertIndex = i;
      break;
    }
  }

  if (insertIndex === 0) {
    return {
      rank: 1,
      insertIndex: 0,
      gapToNext: null,
      nextRank: null,
    };
  }

  return {
    rank: insertIndex + 1,
    insertIndex,
    gapToNext: Math.max(1, rows[insertIndex - 1]!.score - guest.score),
    nextRank: insertIndex,
  };
}

export function computeEndlessOverallProjectedRank(
  rows: EndlessOverallLeaderboardEntry[],
  guest: EndlessOverallLeaderboardEntry | null,
): GenericProjectedRank | null {
  if (!guest || guest.totalBestRounds <= 0) return null;

  let insertIndex = rows.length;
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i]!;
    if (
      guest.totalBestRounds > row.totalBestRounds ||
      (guest.totalBestRounds === row.totalBestRounds &&
        guest.modesPlayed > row.modesPlayed) ||
      (guest.totalBestRounds === row.totalBestRounds &&
        guest.modesPlayed === row.modesPlayed &&
        guest.totalBestScore >= row.totalBestScore)
    ) {
      insertIndex = i;
      break;
    }
  }

  if (insertIndex === 0) {
    return {
      rank: 1,
      insertIndex: 0,
      gapToNext: null,
      nextRank: null,
    };
  }

  return {
    rank: insertIndex + 1,
    insertIndex,
    gapToNext: Math.max(
      1,
      rows[insertIndex - 1]!.totalBestRounds - guest.totalBestRounds,
    ),
    nextRank: insertIndex,
  };
}

export function computeDailyProjectedRank(
  rows: SoloLeaderboardEntry[],
  guest: SoloLeaderboardEntry | null,
): GenericProjectedRank | null {
  if (!guest || guest.status === "IN_PROGRESS") return null;

  let insertIndex = rows.length;
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i]!;
    if (
      guest.score > row.score ||
      (guest.score === row.score && guest.attemptsUsed <= row.attemptsUsed)
    ) {
      insertIndex = i;
      break;
    }
  }

  if (insertIndex === 0) {
    return {
      rank: 1,
      insertIndex: 0,
      gapToNext: null,
      nextRank: null,
    };
  }

  return {
    rank: insertIndex + 1,
    insertIndex,
    gapToNext: Math.max(1, rows[insertIndex - 1]!.score - guest.score),
    nextRank: insertIndex,
  };
}
