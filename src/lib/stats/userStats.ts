export const SOLO_ACTIVE_DELTA_MAX_SEC = 60;
export const LEGACY_SOLO_DURATION_CAP_SEC = 900;
export const MULTIPLAYER_DURATION_CAP_SEC = 7200;
export const SOLO_ENDLESS_QUALIFYING_ROUNDS = 3;

export type UserStatsModeKey =
  | "GUESS_AGENT"
  | "THIRD_WHEEL"
  | "CALLOUTS"
  | "MAP_CALLOUTS"
  | "ABILITY_BLITZ"
  | "KILL_OR_TAG"
  | "IMPOSTER_ENDLESS"
  | "DAILY_CASEFILE"
  | "DAILY_IMPOSTER";

export type UserStatsModeCategory = "multiplayer" | "endless" | "daily";

export interface ModeStatEntry {
  mode: UserStatsModeKey;
  category: UserStatsModeCategory;
  sessions: number;
  playtimeSec: number;
  wins: number;
  losses: number;
  draws: number;
  winRatePct: number;
  bestScore: number;
  bestRounds: number;
  bestCombo: number;
  totalRoundsCleared: number;
  avgAttemptsUsed: number | null;
  currentStreak: number;
  bestStreak: number;
  lastPlayedAt: string | null;
}

export interface UserRivalStat {
  userId: string;
  name: string;
  image: string | null;
  matches: number;
  wins: number;
  losses: number;
}

export interface UserCareerHighlights {
  longestMatchSec: number;
  favoriteMode: UserStatsModeKey | null;
  awardsCount: number;
  topRival: UserRivalStat | null;
}

export interface UserCareerStats {
  userId: string;
  memberSince: string;
  isAnonymous: boolean;
  overview: {
    totalPlaytimeSec: number;
    multiplayerPlaytimeSec: number;
    soloPlaytimeSec: number;
    totalSessions: number;
    multiplayerMatches: number;
    multiplayerWins: number;
    multiplayerWinRatePct: number;
    endlessRuns: number;
    dailyAttempts: number;
    dailyWins: number;
    activeDailyStreak: number;
  };
  modes: ModeStatEntry[];
  highlights: UserCareerHighlights;
}

export interface AdminUserStatsSummary {
  totalPlaytimeSec: number;
  multiplayerMatches: number;
  soloRuns: number;
  dailyAttempts: number;
  favoriteMode: UserStatsModeKey | null;
  lastActiveAt: string | null;
}

export function computeSoloActiveDeltaSec(
  previousUpdatedAt: Date,
  now: Date,
  maxDeltaSec = SOLO_ACTIVE_DELTA_MAX_SEC,
): number {
  const diffSec = Math.floor((now.getTime() - previousUpdatedAt.getTime()) / 1000);
  if (!Number.isFinite(diffSec) || diffSec <= 0) {
    return 0;
  }
  return Math.min(maxDeltaSec, diffSec);
}

export function estimateLegacyDurationSec(
  startedAt: Date,
  endedOrUpdatedAt: Date | null,
  maxSec = LEGACY_SOLO_DURATION_CAP_SEC,
): number {
  if (!endedOrUpdatedAt) {
    return 0;
  }
  const diffSec = Math.floor((endedOrUpdatedAt.getTime() - startedAt.getTime()) / 1000);
  if (!Number.isFinite(diffSec) || diffSec <= 0) {
    return 0;
  }
  return Math.min(maxSec, diffSec);
}

export function formatPlaytime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) {
    return "0m";
  }
  const totalSec = Math.floor(seconds);
  if (totalSec < 60) {
    return `${totalSec}s`;
  }
  const totalMin = Math.floor(totalSec / 60);
  if (totalMin < 60) {
    return `${totalMin}m`;
  }
  const hours = Math.floor(totalMin / 60);
  const mins = totalMin % 60;
  return `${hours}h ${String(mins).padStart(2, "0")}m`;
}

export function formatCompactPlaytime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) {
    return "0m";
  }
  const totalSec = Math.floor(seconds);
  if (totalSec >= 100 * 3600) {
    const hours = Math.floor(totalSec / 3600);
    return `${hours.toLocaleString("en-US")}h`;
  }
  return formatPlaytime(totalSec);
}

export function pickFavoriteMode(
  modes: Array<{
    mode: UserStatsModeKey;
    playtimeSec: number;
    sessions: number;
  }>,
): UserStatsModeKey | null {
  let best: {
    mode: UserStatsModeKey;
    playtimeSec: number;
    sessions: number;
  } | null = null;

  for (const entry of modes) {
    if (entry.sessions <= 0 && entry.playtimeSec <= 0) {
      continue;
    }
    if (!best) {
      best = entry;
      continue;
    }
    if (
      entry.playtimeSec > best.playtimeSec ||
      (entry.playtimeSec === best.playtimeSec && entry.sessions > best.sessions)
    ) {
      best = entry;
    }
  }

  return best?.mode ?? null;
}
