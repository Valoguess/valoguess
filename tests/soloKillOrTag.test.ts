import { describe, expect, it } from "vitest";
import {
  WEAPON_DAMAGE_PROFILES,
  createInitialKillOrTagState,
  generateKillOrTagRound,
  parseKillOrTagState,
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

  it("uses Patch 9.10+ Phantom two-tier damage falloff", () => {
    const phantom = WEAPON_DAMAGE_PROFILES.find((w) => w.name === "Phantom");
    expect(phantom).toBeDefined();
    expect(phantom!.ranges).toEqual([
      { minM: 0, maxM: 20, head: 156, body: 39, leg: 33 },
      { minM: 20, maxM: 50, head: 140, body: 35, leg: 29 },
    ]);
  });

  it("parses lastOutcome and derives failedRound from lastOutcome on FINISHED", () => {
    const parsed = parseKillOrTagState({
      currentRound: 2,
      heartsRemaining: 0,
      combo: 0,
      lastCleared: null,
      lastOutcome: {
        roundIndex: 1,
        kind: "DAMAGE",
        prompt: "Final test prompt",
        userAnswer: "ALIVE",
        correctAnswer: "DEAD",
        explanation: "1×160 = 160 dmg vs 150 HP (lethal).",
        pointsEarned: 0,
        correct: false,
        heartRestored: false,
      },
    });

    expect(parsed.lastOutcome).not.toBeNull();
    expect(parsed.lastOutcome?.correctAnswer).toBe("DEAD");

    const finished = toKillOrTagPublicView({
      runId: "r1",
      seed: "kt-seed",
      status: "FINISHED",
      roundsCleared: 1,
      score: 120,
      bestCombo: 1,
      state: parsed,
      personalBest: { bestScore: 120, bestRounds: 1, bestCombo: 1, totalRuns: 1 },
      isNewBest: true,
    });
    expect(finished.failedRound?.roundIndex).toBe(1);
    expect(finished.failedRound?.prompt).toBe("Final test prompt");
    expect(finished.failedRound?.correctAnswer).toBe("DEAD");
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
