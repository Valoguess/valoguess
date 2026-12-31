import { getPreviousDateKey } from "./prng";
import type { SoloAttemptStatus, SoloStreakStats } from "./types";

export interface CompletedAttemptRecord {
  dateKey: string;
  status: SoloAttemptStatus;
  score: number;
}

export function computeSoloStreakStats(
  rows: readonly CompletedAttemptRecord[],
  todayDateKey: string,
): SoloStreakStats {
  const completed = rows.filter(
    (row) => row.status === "WON" || row.status === "LOST",
  );
  const totalPlayed = completed.length;

  if (totalPlayed === 0) {
    return {
      currentStreak: 0,
      bestStreak: 0,
      totalPlayed: 0,
      totalWon: 0,
      winRate: 0,
      averageScore: 0,
    };
  }

  const wonDates = new Set<string>();
  let totalWon = 0;
  let scoreSum = 0;

  for (const row of completed) {
    scoreSum += Number.isFinite(row.score) ? row.score : 0;
    if (row.status === "WON") {
      totalWon += 1;
      wonDates.add(row.dateKey);
    }
  }

  let currentStreak = 0;
  let cursor = wonDates.has(todayDateKey)
    ? todayDateKey
    : getPreviousDateKey(todayDateKey);

  while (wonDates.has(cursor)) {
    currentStreak += 1;
    cursor = getPreviousDateKey(cursor);
  }

  const sortedWonDates = [...wonDates].sort();
  let bestStreak = 0;
  let run = 0;
  let prev: string | null = null;

  for (const dateKey of sortedWonDates) {
    if (prev && getPreviousDateKey(dateKey) === prev) {
      run += 1;
    } else {
      run = 1;
    }
    if (run > bestStreak) {
      bestStreak = run;
    }
    prev = dateKey;
  }

  return {
    currentStreak,
    bestStreak,
    totalPlayed,
    totalWon,
    winRate: Math.round((totalWon / totalPlayed) * 100),
    averageScore: Math.round(scoreSum / totalPlayed),
  };
}
