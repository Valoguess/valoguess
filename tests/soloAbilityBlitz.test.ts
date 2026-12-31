import { describe, expect, it } from "vitest";
import { AGENTS } from "@/consts/agents";
import { AGENT_ABILITIES_DATA } from "@/lib/solo/abilitiesData";
import {
  createInitialAbilityBlitzState,
  generateAbilityBlitzRound,
  toAbilityBlitzPublicView,
} from "@/lib/solo/abilityBlitz";

describe("Ability Icon Blitz dataset & engine", () => {
  it("contains 120 abilities covering all 30 agents with C/Q/E/X slots", () => {
    expect(AGENT_ABILITIES_DATA).toHaveLength(120);
    const agentIds = new Set(AGENT_ABILITIES_DATA.map((a) => a.agentId));
    expect(agentIds.size).toBe(AGENTS.length);

    for (const agent of AGENTS) {
      const slots = AGENT_ABILITIES_DATA.filter((a) => a.agentId === agent.id)
        .map((a) => a.slot)
        .sort();
      expect(slots).toEqual(["C", "E", "Q", "X"]);
    }
  });

  it("escalates hint visibility and distractor count while redacting answer", () => {
    const state = createInitialAbilityBlitzState();
    const pb = { bestScore: 0, bestRounds: 0, bestCombo: 0, totalRuns: 0 };

    const easyRound = generateAbilityBlitzRound("ab-seed", 0, []);
    expect(easyRound.options).toHaveLength(4);
    expect(new Set(easyRound.options).size).toBe(4);
    expect(easyRound.options).toContain(easyRound.target.agentId);

    const easyView = toAbilityBlitzPublicView({
      runId: "r1",
      seed: "ab-seed",
      status: "IN_PROGRESS",
      roundsCleared: 0,
      score: 0,
      bestCombo: 0,
      state,
      personalBest: pb,
    });
    expect(easyView.abilityName).toBe(easyRound.target.name);
    expect(easyView.slot).toBe(easyRound.target.slot);
    expect(easyView.failedRound).toBeNull();

    const hardRound = generateAbilityBlitzRound("ab-seed", 12, []);
    expect(hardRound.options).toHaveLength(6);
    expect(new Set(hardRound.options).size).toBe(6);
    expect(hardRound.options).toContain(hardRound.target.agentId);

    const hardView = toAbilityBlitzPublicView({
      runId: "r1",
      seed: "ab-seed",
      status: "IN_PROGRESS",
      roundsCleared: 12,
      score: 1400,
      bestCombo: 6,
      state: { ...state, currentRound: 12 },
      personalBest: pb,
    });
    expect(hardView.abilityName).toBeNull();
    expect(hardView.slot).toBeNull();
    expect(hardView.shortHint).toBeNull();
    expect(hardView.wrongPicks).toEqual([]);
  });

  it("uses opaque HMAC tokens and rejects tampered or traversal tokens", async () => {
    const testSecret = "vitest-hmac-secret-key-for-unit-tests";
    const {
      getAbilityIconToken,
      getAbilityIconUrl,
      resolveAbilityByIconToken,
    } = await import("@/lib/solo/abilityIconToken");

    const sample = AGENT_ABILITIES_DATA[0]!;
    const token = getAbilityIconToken(sample.id, testSecret);
    const url = getAbilityIconUrl(sample.id, testSecret);
    expect(url).toMatch(/^\/api\/solo\/ability-icon\/[a-f0-9]{24}$/);
    expect(url).not.toContain(sample.agentId);
    expect(url).not.toContain(sample.name.toLowerCase());

    expect(resolveAbilityByIconToken(token, testSecret)?.id).toBe(sample.id);
    expect(resolveAbilityByIconToken("../../etc/passwd", testSecret)).toBeNull();
    expect(resolveAbilityByIconToken("deadbeef", testSecret)).toBeNull();
    expect(resolveAbilityByIconToken("0".repeat(24), testSecret)).toBeNull();
  });
});
