import type { LeaderboardEntry } from "@/services/leaderboard";

export type LeaderboardTabId = "regulars" | "guessAgent" | "callouts" | "weekly";

export interface ProjectedRank {
  rank: number;
  insertIndex: number;
  gamesToNextRank: number | null;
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
