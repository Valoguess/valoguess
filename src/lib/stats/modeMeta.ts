import type {
  ModeStatEntry,
  UserStatsModeCategory,
  UserStatsModeKey,
} from "./userStats";

export interface ModeMetaEntry {
  label: string;
  shortLabel: string;
  category: UserStatsModeCategory;
  categoryLabel: string;
  sessionUnit: string;
  sessionUnitPlural: string;
  href: string;
  dotColor: string;
  badgeClass: string;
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
    dotColor: "#34C796",
    badgeClass: "bg-vg-mint-bg text-vg-mint border-vg-mint/30",
  },
  ABILITY_BLITZ: {
    label: "Ability Blitz",
    shortLabel: "Abilities",
    category: "endless",
    categoryLabel: "Endless",
    sessionUnit: "run",
    sessionUnitPlural: "runs",
    href: "/daily/abilities",
    dotColor: "#E5A93C",
    badgeClass: "bg-vg-brass/15 text-vg-brass border-vg-brass/35",
  },
  KILL_OR_TAG: {
    label: "Kill or Tag?",
    shortLabel: "Kill/Tag",
    category: "endless",
    categoryLabel: "Endless",
    sessionUnit: "run",
    sessionUnitPlural: "runs",
    href: "/daily/kill-or-tag",
    dotColor: "#E8454E",
    badgeClass: "bg-vg-accent/15 text-vg-accent border-vg-accent/35",
  },
  IMPOSTER_ENDLESS: {
    label: "Imposter",
    shortLabel: "Imposter",
    category: "endless",
    categoryLabel: "Endless",
    sessionUnit: "run",
    sessionUnitPlural: "runs",
    href: "/daily/endless",
    dotColor: "#F59E0B",
    badgeClass: "bg-vg-brass/15 text-vg-brass border-vg-brass/35",
  },
  DAILY_CASEFILE: {
    label: "Daily Casefile",
    shortLabel: "Casefile",
    category: "daily",
    categoryLabel: "Daily",
    sessionUnit: "day",
    sessionUnitPlural: "days",
    href: "/daily/casefile",
    dotColor: "#10B981",
    badgeClass: "bg-vg-mint-bg text-vg-mint border-vg-mint/30",
  },
  DAILY_IMPOSTER: {
    label: "Daily Imposter",
    shortLabel: "D. Imposter",
    category: "daily",
    categoryLabel: "Daily",
    sessionUnit: "day",
    sessionUnitPlural: "days",
    href: "/daily/imposter",
    dotColor: "#D97706",
    badgeClass: "bg-vg-brass/15 text-vg-brass border-vg-brass/35",
  },
  GUESS_AGENT: {
    label: "Guess the Agent",
    shortLabel: "1v1",
    category: "multiplayer",
    categoryLabel: "1v1",
    sessionUnit: "match",
    sessionUnitPlural: "matches",
    href: "/lobby?mode=guess-agent",
    dotColor: "#60A5FA",
    badgeClass: "bg-vg-defense-bg text-vg-defense border-vg-defense/30",
  },
  THIRD_WHEEL: {
    label: "Third Wheel",
    shortLabel: "3P",
    category: "multiplayer",
    categoryLabel: "3P",
    sessionUnit: "match",
    sessionUnitPlural: "matches",
    href: "/lobby?mode=third-wheel",
    dotColor: "#A78BFA",
    badgeClass: "bg-[#7D6FD6]/15 text-[#A78BFA] border-[#7D6FD6]/35",
  },
  CALLOUTS: {
    label: "Team Callouts",
    shortLabel: "4–10P",
    category: "multiplayer",
    categoryLabel: "4–10P",
    sessionUnit: "match",
    sessionUnitPlural: "matches",
    href: "/lobby?mode=callouts",
    dotColor: "#3B82F6",
    badgeClass: "bg-vg-defense-bg text-vg-defense border-vg-defense/30",
  },
};

export function formatSessionCount(
  mode: UserStatsModeKey,
  count: number,
): string {
  const meta = MODE_META[mode];
  return `${count} ${count === 1 ? meta.sessionUnit : meta.sessionUnitPlural}`;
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
