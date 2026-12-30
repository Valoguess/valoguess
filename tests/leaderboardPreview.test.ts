import { describe, expect, it } from "vitest";
import { computeProjectedRank } from "@/lib/leaderboardPreview";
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
