import type {
  ModeStatEntry,
  UserStatsModeCategory,
  UserStatsModeKey,
} from "./userStats";

export const PLAYTIME_BAR_COLORS = [
  "#E8454E",
  "#8A92A0",
  "#68707E",
  "#4F5663",
  "#3B404B",
] as const;

export interface ModeMetaEntry {
  label: string;
  shortLabel: string;
  category: UserStatsModeCategory;
  categoryLabel: string;
  sessionUnit: string;
  sessionUnitPlural: string;
  href: string;
}

export const MODE_META: Record<UserStatsModeKey, ModeMetaEntry> = {
  MAP_CALLOUTS: {
    label: "Map Callouts",
    shortLabel: "Callouts",
    category: "endless",
    categoryLabel: "Endless",
    sessionUnit: "run",
    sessionUnitPlural: "runs",
    href: "/daily/callouts",
  },
  ABILITY_BLITZ: {
    label: "Ability Blitz",
    shortLabel: "Abilities",
    category: "endless",
    categoryLabel: "Endless",
    sessionUnit: "run",
    sessionUnitPlural: "runs",
    href: "/daily/abilities",
  },
  KILL_OR_TAG: {
    label: "Kill or Tag?",
    shortLabel: "Kill/Tag",
    category: "endless",
    categoryLabel: "Endless",
    sessionUnit: "run",
    sessionUnitPlural: "runs",
    href: "/daily/kill-or-tag",
  },
  IMPOSTER_ENDLESS: {
    label: "Imposter",
    shortLabel: "Imposter",
    category: "endless",
    categoryLabel: "Endless",
    sessionUnit: "run",
    sessionUnitPlural: "runs",
    href: "/daily/endless",
  },
  DAILY_CASEFILE: {
    label: "Daily Casefile",
    shortLabel: "Casefile",
    category: "daily",
    categoryLabel: "Daily",
    sessionUnit: "day",
    sessionUnitPlural: "days",
    href: "/daily/casefile",
  },
  DAILY_IMPOSTER: {
    label: "Daily Imposter",
    shortLabel: "D. Imposter",
    category: "daily",
    categoryLabel: "Daily",
    sessionUnit: "day",
    sessionUnitPlural: "days",
    href: "/daily/imposter",
  },
  GUESS_AGENT: {
    label: "Guess the Agent",
    shortLabel: "1v1",
    category: "multiplayer",
    categoryLabel: "1v1",
    sessionUnit: "match",
    sessionUnitPlural: "matches",
    href: "/lobby?mode=guess-agent",
  },
  THIRD_WHEEL: {
    label: "Third Wheel",
    shortLabel: "3P",
    category: "multiplayer",
    categoryLabel: "3P",
    sessionUnit: "match",
    sessionUnitPlural: "matches",
    href: "/lobby?mode=third-wheel",
  },
  CALLOUTS: {
    label: "Team Callouts",
    shortLabel: "4–10P",
    category: "multiplayer",
    categoryLabel: "4–10P",
    sessionUnit: "match",
    sessionUnitPlural: "matches",
    href: "/lobby?mode=callouts",
  },
};

export function getPlaytimeRankColor(index: number): string {
  return (
    PLAYTIME_BAR_COLORS[Math.min(index, PLAYTIME_BAR_COLORS.length - 1)] ??
    "#3B404B"
  );
}

export function formatSessionCount(
  mode: UserStatsModeKey,
  count: number,
): string {
  const meta = MODE_META[mode];
  return `${count} ${count === 1 ? meta.sessionUnit : meta.sessionUnitPlural}`;
}

export function formatModeSecondaryMeta(entry: ModeStatEntry): string {
  const meta = MODE_META[entry.mode];
  if (entry.sessions === 0) {
    return meta.categoryLabel;
  }
  return `${meta.categoryLabel} · ${formatSessionCount(entry.mode, entry.sessions)}`;
}

export function formatModePrimaryRecord(entry: ModeStatEntry): string {
  if (entry.sessions === 0) {
    return "Not played";
  }

  if (entry.category === "multiplayer") {
    const base = `${entry.winRatePct}% win (${entry.wins}–${entry.losses})`;
    return entry.draws > 0 ? `${base} · ${entry.draws}D` : base;
  }

  if (entry.category === "daily") {
    const base = `${entry.winRatePct}% solved`;
    if (entry.currentStreak > 0) {
      return `${base} · ${entry.currentStreak}d streak`;
    }
    if (entry.bestStreak > 0) {
      return `${base} · Best ${entry.bestStreak}d`;
    }
    return base;
  }

  if (entry.mode === "MAP_CALLOUTS") {
    return entry.bestScore > 0
      ? `PB ${entry.bestScore.toLocaleString()} pts`
      : `${entry.totalRoundsCleared} cleared`;
  }

  const parts: string[] = [];
  if (entry.bestRounds > 0) {
    parts.push(`PB ${entry.bestRounds}r`);
  } else if (entry.bestScore > 0) {
    parts.push(`PB ${entry.bestScore.toLocaleString()} pts`);
  }
  if (entry.bestCombo >= 2) {
    parts.push(`${entry.bestCombo}× combo`);
  }
  return parts.length > 0 ? parts.join(" · ") : "In progress";
}
