import { describe, expect, it } from "vitest";
import {
  computeDailyProjectedRank,
  computeEndlessModeProjectedRank,
  computeEndlessOverallProjectedRank,
  computeProjectedRank,
} from "@/lib/leaderboardPreview";
import type {
  EndlessLeaderboardEntry,
  EndlessOverallLeaderboardEntry,
  SoloLeaderboardEntry,
} from "@/lib/solo/types";
import type { LeaderboardEntry } from "@/services/leaderboard";

function makeEntry(
  overrides: Partial<LeaderboardEntry> & { userId: string },
): LeaderboardEntry {
  return {
    name: overrides.userId,
    username: overrides.userId,
    image: null,
    banner: null,
    tagline: null,
    totalGames: 0,
    totalWins: 0,
    guessAgentGames: 0,
    guessAgentWins: 0,
    calloutsGames: 0,
    calloutsWins: 0,
    iglWins: 0,
    operativeWins: 0,
    weeklyGames: 0,
    weeklyWins: 0,
    ...overrides,
  };
}

describe("computeProjectedRank", () => {
  const board: LeaderboardEntry[] = [
    makeEntry({ userId: "a", totalGames: 20, totalWins: 12 }),
    makeEntry({ userId: "b", totalGames: 10, totalWins: 5 }),
    makeEntry({ userId: "c", totalGames: 10, totalWins: 3 }),
    makeEntry({ userId: "d", totalGames: 4, totalWins: 2 }),
  ];

  it("returns null when guest has no games on the active tab", () => {
    expect(computeProjectedRank(board, null, "regulars")).toBeNull();
    expect(
      computeProjectedRank(board, makeEntry({ userId: "g" }), "regulars"),
    ).toBeNull();
    expect(
      computeProjectedRank(
        board,
        makeEntry({ userId: "g", totalGames: 5, calloutsGames: 0 }),
        "callouts",
      ),
    ).toBeNull();
  });

  it("places guest at #1 when beating top player or on an empty board", () => {
    expect(
      computeProjectedRank(
        board,
        makeEntry({ userId: "g", totalGames: 25, totalWins: 1 }),
        "regulars",
      ),
    ).toEqual({
      rank: 1,
      insertIndex: 0,
      gamesToNextRank: null,
      nextRank: null,
    });

    expect(
      computeProjectedRank(
        [],
        makeEntry({ userId: "g", totalGames: 1, totalWins: 1 }),
        "regulars",
      ),
    ).toEqual({
      rank: 1,
      insertIndex: 0,
      gamesToNextRank: null,
      nextRank: null,
    });
  });

  it("breaks ties by wins and reports games behind the next rank", () => {
    expect(
      computeProjectedRank(
        board,
        makeEntry({ userId: "g", totalGames: 10, totalWins: 4 }),
        "regulars",
      ),
    ).toEqual({
      rank: 3,
      insertIndex: 2,
      gamesToNextRank: 1,
      nextRank: 2,
    });

    expect(
      computeProjectedRank(
        board,
        makeEntry({ userId: "g", totalGames: 6, totalWins: 3 }),
        "regulars",
      ),
    ).toEqual({
      rank: 4,
      insertIndex: 3,
      gamesToNextRank: 4,
      nextRank: 3,
    });
  });
});

describe("solo and endless projected ranks", () => {
  it("projects endless mode rank on empty and populated boards", () => {
    const makeRun = (
      userId: string,
      score: number,
      roundsCleared: number,
      bestCombo: number,
    ): EndlessLeaderboardEntry => ({
      userId,
      name: userId,
      username: userId,
      image: null,
      banner: null,
      tagline: null,
      score,
      roundsCleared,
      bestCombo,
      completedAt: null,
    });

    const board = [makeRun("a", 5000, 1, 1), makeRun("b", 3200, 2, 2)];

    expect(
      computeEndlessModeProjectedRank([], makeRun("g", 1200, 1, 1)),
    ).toEqual({
      rank: 1,
      insertIndex: 0,
      gapToNext: null,
      nextRank: null,
    });

    expect(
      computeEndlessModeProjectedRank(board, makeRun("g", 3200, 3, 2)),
    ).toEqual({
      rank: 2,
      insertIndex: 1,
      gapToNext: 1800,
      nextRank: 1,
    });

    expect(
      computeEndlessModeProjectedRank(board, makeRun("g", 0, 0, 0)),
    ).toBeNull();
  });

  it("projects endless overall rank by combined best rounds", () => {
    const makeOverall = (
      userId: string,
      totalBestRounds: number,
      modesPlayed: number,
      totalBestScore: number,
    ): EndlessOverallLeaderboardEntry => ({
      userId,
      name: userId,
      username: userId,
      image: null,
      banner: null,
      tagline: null,
      totalBestRounds,
      totalBestScore,
      modesPlayed,
      modeRounds: {
        IMPOSTER_ENDLESS: totalBestRounds,
        MAP_CALLOUTS: 0,
        ABILITY_BLITZ: 0,
        KILL_OR_TAG: 0,
      },
    });

    const board = [
      makeOverall("a", 12, 3, 9000),
      makeOverall("b", 8, 2, 4000),
    ];

    expect(
      computeEndlessOverallProjectedRank(board, makeOverall("g", 8, 3, 2000)),
    ).toEqual({
      rank: 2,
      insertIndex: 1,
      gapToNext: 4,
      nextRank: 1,
    });
  });

  it("projects daily rank by score and fewer attempts", () => {
    const makeDaily = (
      userId: string,
      score: number,
      attemptsUsed: number,
      status: SoloLeaderboardEntry["status"] = "WON",
    ): SoloLeaderboardEntry => ({
      userId,
      name: userId,
      username: userId,
      image: null,
      banner: null,
      tagline: null,
      status,
      score,
      attemptsUsed,
      completedAt: null,
    });

    const board = [makeDaily("a", 100, 2), makeDaily("b", 80, 4)];

    expect(
      computeDailyProjectedRank(board, makeDaily("g", 80, 3)),
    ).toEqual({
      rank: 2,
      insertIndex: 1,
      gapToNext: 20,
      nextRank: 1,
    });

    expect(
      computeDailyProjectedRank(board, makeDaily("g", 0, 0, "IN_PROGRESS")),
    ).toBeNull();
  });
});
