import { describe, expect, it } from "vitest";
import {
  LEGACY_SOLO_DURATION_CAP_SEC,
  SOLO_ACTIVE_DELTA_MAX_SEC,
  computeSoloActiveDeltaSec,
  estimateLegacyDurationSec,
  formatPlaytime,
  pickFavoriteMode,
} from "@/lib/stats/userStats";

describe("userStats helpers", () => {
  it("clamps solo active delta seconds to prevent AFK inflation", () => {
    const base = new Date("2027-01-01T10:00:00.000Z");
    expect(computeSoloActiveDeltaSec(base, new Date("2027-01-01T09:59:50.000Z"))).toBe(0);
    expect(computeSoloActiveDeltaSec(base, new Date("2027-01-01T10:00:00.000Z"))).toBe(0);
    expect(computeSoloActiveDeltaSec(base, new Date("2027-01-01T10:00:25.900Z"))).toBe(25);
    expect(computeSoloActiveDeltaSec(base, new Date("2027-01-01T12:00:00.000Z"))).toBe(
      SOLO_ACTIVE_DELTA_MAX_SEC,
    );
    expect(computeSoloActiveDeltaSec(base, new Date("2027-01-01T10:02:00.000Z"), 90)).toBe(90);
  });

  it("estimates legacy durations safely with cap", () => {
    const start = new Date("2027-01-01T10:00:00.000Z");
    expect(estimateLegacyDurationSec(start, null)).toBe(0);
    expect(estimateLegacyDurationSec(start, new Date("2027-01-01T09:55:00.000Z"))).toBe(0);
    expect(estimateLegacyDurationSec(start, new Date("2027-01-01T10:04:30.000Z"))).toBe(270);
    expect(estimateLegacyDurationSec(start, new Date("2027-01-01T15:00:00.000Z"))).toBe(
      LEGACY_SOLO_DURATION_CAP_SEC,
    );
  });

  it("formats playtime cleanly across seconds, minutes, and hours", () => {
    expect(formatPlaytime(0)).toBe("0m");
    expect(formatPlaytime(-12)).toBe("0m");
    expect(formatPlaytime(45)).toBe("45s");
    expect(formatPlaytime(60)).toBe("1m");
    expect(formatPlaytime(754)).toBe("12m");
    expect(formatPlaytime(3600)).toBe("1h 00m");
    expect(formatPlaytime(7500)).toBe("2h 05m");
  });

  it("picks favorite mode by playtime, breaking ties by session count", () => {
    expect(
      pickFavoriteMode([
        { mode: "MAP_CALLOUTS", playtimeSec: 0, sessions: 0 },
        { mode: "ABILITY_BLITZ", playtimeSec: 0, sessions: 0 },
      ]),
    ).toBeNull();

    expect(
      pickFavoriteMode([
        { mode: "MAP_CALLOUTS", playtimeSec: 600, sessions: 2 },
        { mode: "ABILITY_BLITZ", playtimeSec: 600, sessions: 5 },
        { mode: "GUESS_AGENT", playtimeSec: 300, sessions: 10 },
      ]),
    ).toBe("ABILITY_BLITZ");

    expect(
      pickFavoriteMode([
        { mode: "MAP_CALLOUTS", playtimeSec: 900, sessions: 2 },
        { mode: "ABILITY_BLITZ", playtimeSec: 600, sessions: 8 },
      ]),
    ).toBe("MAP_CALLOUTS");
  });
});
