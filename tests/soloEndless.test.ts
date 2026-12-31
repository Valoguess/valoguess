import { describe, expect, it } from "vitest";
import { AGENTS } from "@/consts/agents";
import {
  SOLO_TRAITS,
  isAmbiguousImposterQuartet,
} from "@/lib/solo/agentTraits";
import {
  ENDLESS_HEART_MILESTONE,
  ENDLESS_IMPOSTER_MAX_HEARTS,
  RECENT_IMPOSTER_WINDOW,
  RECENT_TRAIT_WINDOW,
  computeEndlessRoundPoints,
  createInitialEndlessImposterState,
  generateEndlessImposterRound,
  getEndlessRoundDifficulty,
  toEndlessImposterPublicView,
} from "@/lib/solo/endlessImposter";

const agentById = new Map(AGENTS.map((a) => [a.id, a]));
const traitById = new Map(SOLO_TRAITS.map((t) => [t.id, t]));

describe("Endless Imposter engine", () => {
  it("generates deterministic 3-vs-1 rounds without immediate trait repeats across 40 rounds", () => {
    const seed = "test-endless-seed-1";
    let recentTraits: string[] = [];
    let recentImposters: string[] = [];

    for (let roundIndex = 0; roundIndex < 40; roundIndex++) {
      const round = generateEndlessImposterRound(
        seed,
        roundIndex,
        recentTraits,
        recentImposters,
      );
      const replay = generateEndlessImposterRound(
        seed,
        roundIndex,
        recentTraits,
        recentImposters,
      );

      expect(round).toEqual(replay);
      expect(round.agentIds).toHaveLength(4);
      expect(new Set(round.agentIds).size).toBe(4);
      expect(round.agentIds).toContain(round.imposterAgentId);
      expect(recentTraits).not.toContain(round.traitId);

      const trait = traitById.get(round.traitId);
      expect(trait).toBeDefined();

      const matching = round.agentIds.filter((id) =>
        trait!.matches(agentById.get(id)!),
      );
      const nonMatching = round.agentIds.filter(
        (id) => !trait!.matches(agentById.get(id)!),
      );
      expect(matching).toHaveLength(3);
      expect(nonMatching).toEqual([round.imposterAgentId]);
      expect(SOLO_TRAITS.length).toBeGreaterThanOrEqual(50);
      expect(
        isAmbiguousImposterQuartet(
          trait!,
          round.agentIds.map((id) => agentById.get(id)!),
          round.imposterAgentId,
        ),
      ).toBe(false);

      recentTraits = [...recentTraits, round.traitId].slice(-RECENT_TRAIT_WINDOW);
      recentImposters = [...recentImposters, round.imposterAgentId].slice(
        -RECENT_IMPOSTER_WINDOW,
      );
    }
  });

  it("escalates difficulty and combo multiplier cleanly", () => {
    expect(getEndlessRoundDifficulty(0).label).toBe("easy");
    expect(getEndlessRoundDifficulty(3).label).toBe("medium");
    expect(getEndlessRoundDifficulty(8).label).toBe("hard");

    expect(computeEndlessRoundPoints("easy", 1)).toBe(100);
    expect(computeEndlessRoundPoints("easy", 2)).toBe(125);
    expect(computeEndlessRoundPoints("easy", 5)).toBe(200);
    expect(computeEndlessRoundPoints("easy", 99)).toBe(200);
    expect(computeEndlessRoundPoints("medium", 1)).toBe(150);
    expect(computeEndlessRoundPoints("hard", 5)).toBe(400);
    expect(ENDLESS_HEART_MILESTONE).toBe(10);
  });

  it("redacts imposter answer and rule while IN_PROGRESS and reveals on FINISHED", () => {
    const state = createInitialEndlessImposterState();
    const pb = { bestScore: 0, bestRounds: 0, bestCombo: 0, totalRuns: 0 };

    const activeView = toEndlessImposterPublicView({
      runId: "run-1",
      seed: "secret-seed",
      status: "IN_PROGRESS",
      roundsCleared: 0,
      score: 0,
      bestCombo: 0,
      state,
      personalBest: pb,
    });

    expect(activeView.maxHearts).toBe(ENDLESS_IMPOSTER_MAX_HEARTS);
    expect(activeView.failedRound).toBeNull();
    expect(activeView.shareText).toBeNull();
    expect(activeView.agentIds).toHaveLength(4);

    const finishedView = toEndlessImposterPublicView({
      runId: "run-1",
      seed: "secret-seed",
      status: "FINISHED",
      roundsCleared: 4,
      score: 625,
      bestCombo: 3,
      state: { ...state, heartsRemaining: 0 },
      personalBest: { bestScore: 625, bestRounds: 4, bestCombo: 3, totalRuns: 1 },
      isNewBest: true,
    });

    expect(finishedView.failedRound).not.toBeNull();
    expect(finishedView.failedRound?.agentIds).toHaveLength(4);
    expect(finishedView.failedRound?.ruleLabel.length).toBeGreaterThan(0);
    expect(finishedView.shareText).toContain("4 rounds cleared");
  });
});
