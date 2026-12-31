import { describe, expect, it } from "vitest";
import {
  createInitialKillOrTagState,
  generateKillOrTagRound,
  toKillOrTagPublicView,
} from "@/lib/solo/killOrTag";

describe("Kill or Tag procedural damage & economy engine", () => {
  it("generates deterministic damage and economy scenarios with valid answers", () => {
    for (let i = 0; i < 50; i++) {
      const r1 = generateKillOrTagRound("kt-seed", i);
      const r2 = generateKillOrTagRound("kt-seed", i);
      expect(r1).toEqual(r2);
      expect(r1.answerChoices).toContain(r1.correctAnswer);
      expect(r1.explanation.length).toBeGreaterThan(5);
      expect(r1.prompt.length).toBeGreaterThan(10);
      if (r1.kind === "DAMAGE") {
        expect(r1.answerChoices).toEqual(["DEAD", "ALIVE"]);
      } else {
        expect(r1.answerChoices).toEqual(["YES", "NO"]);
      }
    }
  });

  it("redacts correctAnswer and explanation while IN_PROGRESS and reveals on FINISHED", () => {
    const state = createInitialKillOrTagState();
    const pb = { bestScore: 0, bestRounds: 0, bestCombo: 0, totalRuns: 0 };

    const active = toKillOrTagPublicView({
      runId: "r1",
      seed: "kt-seed",
      status: "IN_PROGRESS",
      roundsCleared: 0,
      score: 0,
      bestCombo: 0,
      state,
      personalBest: pb,
    });
    expect(active.failedRound).toBeNull();
    expect(active.shareText).toBeNull();
    expect(active.answerChoices.length).toBe(2);

    const finished = toKillOrTagPublicView({
      runId: "r1",
      seed: "kt-seed",
      status: "FINISHED",
      roundsCleared: 3,
      score: 360,
      bestCombo: 3,
      state: { ...state, heartsRemaining: 0 },
      personalBest: { bestScore: 360, bestRounds: 3, bestCombo: 3, totalRuns: 1 },
      isNewBest: true,
    });
    expect(finished.failedRound).not.toBeNull();
    expect(finished.failedRound?.explanation.length).toBeGreaterThan(5);
    expect(finished.shareText).toContain("3 calls right");
  });
});
