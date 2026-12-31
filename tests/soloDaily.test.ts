import { describe, expect, it } from "vitest";
import { AGENTS } from "@/consts/agents";
import {
  SOLO_TRAITS,
  evaluateSoloTrait,
  getSoloTraitById,
  isAmbiguousImposterQuartet,
} from "@/lib/solo/agentTraits";
import {
  CASEFILE_DECK_SIZE,
  CASEFILE_MAX_QUESTIONS,
  buildCasefileShareText,
  computeCasefileScore,
  generateDailyCasefile,
  toCasefilePublicView,
} from "@/lib/solo/casefile";
import {
  IMPOSTER_MAX_HEARTS,
  IMPOSTER_TOTAL_ROUNDS,
  buildImposterShareText,
  generateDailyImposter,
  toImposterPublicView,
} from "@/lib/solo/imposter";
import {
  getNextResetIso,
  getPreviousDateKey,
  getPuzzleNumber,
  getUtcDateKey,
  isValidDateKey,
} from "@/lib/solo/prng";
import { computeSoloStreakStats } from "@/lib/solo/streaks";

function addDaysUtc(startDateKey: string, offset: number): string {
  const base = new Date(`${startDateKey}T00:00:00.000Z`).getTime();
  return new Date(base + offset * 86_400_000).toISOString().slice(0, 10);
}

describe("solo PRNG and UTC date helpers", () => {
  it("formats UTC date keys and validates calendar dates", () => {
    expect(getUtcDateKey(new Date("2027-01-15T23:59:59.000Z"))).toBe("2027-01-15");
    expect(isValidDateKey("2027-01-15")).toBe(true);
    expect(isValidDateKey("2027-02-30")).toBe(false);
    expect(isValidDateKey("not-a-date")).toBe(false);
  });

  it("computes puzzle numbers, previous date keys, and next UTC midnight", () => {
    expect(getPuzzleNumber("2026-01-01")).toBe(1);
    expect(getPuzzleNumber("2026-01-02")).toBe(2);
    expect(getPreviousDateKey("2026-01-01")).toBe("2025-12-31");
    expect(getNextResetIso(new Date("2027-01-01T14:30:00.000Z"))).toBe(
      "2027-01-02T00:00:00.000Z",
    );
  });
});

describe("SOLO_TRAITS integrity", () => {
  it("has unique ids and every trait matches >= 3 agents and excludes >= 1 agent", () => {
    const ids = new Set<string>();
    for (const trait of SOLO_TRAITS) {
      expect(ids.has(trait.id), `Duplicate trait ${trait.id}`).toBe(false);
      ids.add(trait.id);

      const matches = AGENTS.filter((agent) => trait.matches(agent));
      const nonMatches = AGENTS.filter((agent) => !trait.matches(agent));
      expect(matches.length, `Trait ${trait.id} too rare`).toBeGreaterThanOrEqual(3);
      expect(nonMatches.length, `Trait ${trait.id} too broad`).toBeGreaterThanOrEqual(1);
    }
  });
});

describe("Daily Casefile engine", () => {
  it("salts daily puzzles differently from unsalted seeds", () => {
    const unsaltedCf = generateDailyCasefile("2026-06-15");
    const saltedCf = generateDailyCasefile("2026-06-15", "test-secret-salt");
    expect(generateDailyCasefile("2026-06-15", "test-secret-salt")).toEqual(
      saltedCf,
    );
    expect(saltedCf.deck.map((q) => q.id)).not.toEqual(
      unsaltedCf.deck.map((q) => q.id),
    );

    const unsaltedImp = generateDailyImposter("2026-06-15");
    const saltedImp = generateDailyImposter("2026-06-15", "test-secret-salt");
    expect(generateDailyImposter("2026-06-15", "test-secret-salt")).toEqual(
      saltedImp,
    );
    expect(saltedImp.rounds.map((r) => r.traitId)).not.toEqual(
      unsaltedImp.rounds.map((r) => r.traitId),
    );
  });

  it("is deterministic for a given date and never repeats secret agent in a 30-day cycle", () => {
    const first = generateDailyCasefile("2026-01-01");
    const second = generateDailyCasefile("2026-01-01");
    expect(first).toEqual(second);

    const seenSecrets = new Set<string>();
    for (let day = 0; day < AGENTS.length; day++) {
      const dateKey = addDaysUtc("2026-01-01", day);
      const puzzle = generateDailyCasefile(dateKey);
      expect(seenSecrets.has(puzzle.secretAgentId)).toBe(false);
      seenSecrets.add(puzzle.secretAgentId);

      expect(puzzle.deck).toHaveLength(CASEFILE_DECK_SIZE);
      expect(new Set(puzzle.deck.map((q) => q.id)).size).toBe(CASEFILE_DECK_SIZE);

      const yesCount = puzzle.deck.filter((q) =>
        evaluateSoloTrait(q.id, puzzle.secretAgentId),
      ).length;
      const noCount = puzzle.deck.length - yesCount;
      expect(yesCount).toBeGreaterThanOrEqual(4);
      expect(noCount).toBeGreaterThanOrEqual(4);
    }
  });

  it("hides secretAgentId and shareText while IN_PROGRESS and reveals on completion", () => {
    const puzzle = generateDailyCasefile("2026-06-15");
    const emptyStreak = computeSoloStreakStats([], "2026-06-15");

    const inProgress = toCasefilePublicView(
      puzzle,
      { status: "IN_PROGRESS", score: 0, state: { asked: [], guesses: [] } },
      emptyStreak,
    );
    expect(inProgress.secretAgentId).toBeNull();
    expect(inProgress.shareText).toBeNull();

    const wonView = toCasefilePublicView(
      puzzle,
      {
        status: "WON",
        score: computeCasefileScore(true, 2).score,
        state: {
          asked: [
            { questionId: "role-duelist", label: "Is a Duelist", answer: "YES" },
            { questionId: "has-smoke", label: "Has a Smoke", answer: "NO" },
          ],
          guesses: [puzzle.secretAgentId],
        },
      },
      { ...emptyStreak, currentStreak: 3 },
    );
    expect(wonView.secretAgentId).toBe(puzzle.secretAgentId);
    expect(wonView.rankTier).toBe("RADIANT");
    expect(wonView.shareText).toContain(`2/${CASEFILE_MAX_QUESTIONS} Qs`);

    const secretName = AGENTS.find((a) => a.id === puzzle.secretAgentId)!.name;
    const share = buildCasefileShareText(puzzle.puzzleNumber, true, wonView.asked, 3);
    expect(share.toLowerCase()).not.toContain(secretName.toLowerCase());
  });
});

describe("Daily Imposter engine", () => {
  it("generates 5 valid 3-vs-1 rounds with unique traits and imposters across 30 days", () => {
    const p1 = generateDailyImposter("2026-03-01");
    const p2 = generateDailyImposter("2026-03-01");
    expect(p1).toEqual(p2);

    for (let day = 0; day < 30; day++) {
      const dateKey = addDaysUtc("2026-03-01", day);
      const puzzle = generateDailyImposter(dateKey);
      expect(puzzle.rounds).toHaveLength(IMPOSTER_TOTAL_ROUNDS);

      const traits = new Set<string>();
      const imposters = new Set<string>();

      for (const round of puzzle.rounds) {
        expect(round.agentIds).toHaveLength(4);
        expect(new Set(round.agentIds).size).toBe(4);
        expect(traits.has(round.traitId)).toBe(false);
        expect(imposters.has(round.imposterAgentId)).toBe(false);
        traits.add(round.traitId);
        imposters.add(round.imposterAgentId);

        const matching = round.agentIds.filter((id) =>
          evaluateSoloTrait(round.traitId, id),
        );
        const nonMatching = round.agentIds.filter(
          (id) => !evaluateSoloTrait(round.traitId, id),
        );
        expect(matching).toHaveLength(3);
        expect(nonMatching).toEqual([round.imposterAgentId]);

        const traitDef = getSoloTraitById(round.traitId)!;
        const quartetAgents = round.agentIds.map(
          (id) => AGENTS.find((a) => a.id === id)!,
        );
        expect(
          isAmbiguousImposterQuartet(
            traitDef,
            quartetAgents,
            round.imposterAgentId,
          ),
        ).toBe(false);
      }
    }
  });

  it("redacts imposter and rule until round cleared or game finished", () => {
    const puzzle = generateDailyImposter("2026-06-15");
    const streak = computeSoloStreakStats([], "2026-06-15");

    const active = toImposterPublicView(
      puzzle,
      {
        status: "IN_PROGRESS",
        score: 180,
        state: {
          currentRound: 1,
          heartsRemaining: IMPOSTER_MAX_HEARTS,
          roundPicks: {},
          clearedRounds: [0],
        },
      },
      streak,
    );

    expect(active.rounds[0]?.imposterAgentId).toBe(puzzle.rounds[0]!.imposterAgentId);
    expect(active.rounds[0]?.ruleLabel).toBe(puzzle.rounds[0]!.ruleLabel);
    expect(active.rounds[1]?.imposterAgentId).toBeNull();
    expect(active.rounds[1]?.ruleLabel).toBeNull();
    expect(active.shareText).toBeNull();

    const share = buildImposterShareText(puzzle.puzzleNumber, true, active.rounds, 2, 4);
    for (const round of puzzle.rounds) {
      const impName = AGENTS.find((a) => a.id === round.imposterAgentId)!.name;
      expect(share.toLowerCase()).not.toContain(impName.toLowerCase());
    }
  });
});

describe("computeSoloStreakStats", () => {
  it("keeps current streak alive through yesterday and tracks best streak accurately", () => {
    const stats = computeSoloStreakStats(
      [
        { dateKey: "2026-05-01", status: "WON", score: 1000 },
        { dateKey: "2026-05-02", status: "WON", score: 750 },
        { dateKey: "2026-05-03", status: "WON", score: 500 },
        { dateKey: "2026-05-04", status: "LOST", score: 0 },
        { dateKey: "2026-05-05", status: "WON", score: 1000 },
        { dateKey: "2026-05-06", status: "WON", score: 1000 },
      ],
      "2026-05-07",
    );

    expect(stats.currentStreak).toBe(2);
    expect(stats.bestStreak).toBe(3);
    expect(stats.totalPlayed).toBe(6);
    expect(stats.totalWon).toBe(5);
    expect(stats.winRate).toBe(83);
  });

  it("resets current streak when a day is missed", () => {
    const stats = computeSoloStreakStats(
      [
        { dateKey: "2026-05-01", status: "WON", score: 1000 },
        { dateKey: "2026-05-02", status: "WON", score: 1000 },
      ],
      "2026-05-04",
    );
    expect(stats.currentStreak).toBe(0);
    expect(stats.bestStreak).toBe(2);
  });
});
