import { Clock, Swords, Users } from "lucide-react";
import { getPublicStats } from "@/services/stats";
import { formatCompactPlaytime } from "@/lib/stats/userStats";

export async function HomeStatsStrip() {
  let stats = null;
  try {
    stats = await getPublicStats();
  } catch {
    return null;
  }

  if (!stats) {
    return null;
  }

  const gamesTooltip = `${stats.totalPartyMatches.toLocaleString("en-US")} party · ${stats.totalSoloGames.toLocaleString("en-US")} solo`;

  return (
    <div
      aria-label="Community stats"
      className="w-full max-w-[440px] mt-3 rounded-xl border border-vg-line bg-vg-surface/85 px-2.5 sm:px-3.5 py-2.5 grid grid-cols-3 divide-x divide-vg-line shadow-[0_3px_0_var(--vg-card-edge)]"
    >
      <div className="flex items-center justify-center gap-2 pr-2 sm:pr-3 min-w-0">
        <div className="hidden sm:flex h-7 w-7 rounded-lg bg-vg-accent/12 border border-vg-accent/25 items-center justify-center shrink-0">
          <Users className="h-3.5 w-3.5 text-vg-accent" />
        </div>
        <div className="flex flex-col items-center sm:items-start min-w-0">
          <span className="font-display text-sm sm:text-base font-black tabular-nums text-vg-ink leading-none">
            {stats.totalUsers.toLocaleString("en-US")}
          </span>
          <span className="text-[9px] sm:text-[10px] font-semibold uppercase tracking-wider text-vg-ink-muted mt-1 leading-none truncate">
            Players
          </span>
        </div>
      </div>

      <div
        title={gamesTooltip}
        className="flex items-center justify-center gap-2 px-2 sm:px-3 min-w-0"
      >
        <div className="hidden sm:flex h-7 w-7 rounded-lg bg-vg-mint/12 border border-vg-mint/25 items-center justify-center shrink-0">
          <Swords className="h-3.5 w-3.5 text-vg-mint" />
        </div>
        <div className="flex flex-col items-center sm:items-start min-w-0">
          <span className="font-display text-sm sm:text-base font-black tabular-nums text-vg-ink leading-none">
            {stats.totalGames.toLocaleString("en-US")}
          </span>
          <span className="text-[9px] sm:text-[10px] font-semibold uppercase tracking-wider text-vg-ink-muted mt-1 leading-none truncate">
            Games Played
          </span>
        </div>
      </div>

      <div className="flex items-center justify-center gap-2 pl-2 sm:pl-3 min-w-0">
        <div className="hidden sm:flex h-7 w-7 rounded-lg bg-vg-brass/15 border border-vg-brass/30 items-center justify-center shrink-0">
          <Clock className="h-3.5 w-3.5 text-vg-brass" />
        </div>
        <div className="flex flex-col items-center sm:items-start min-w-0">
          <span className="font-display text-sm sm:text-base font-black tabular-nums text-vg-ink leading-none">
            {formatCompactPlaytime(stats.totalPlaytimeSec)}
          </span>
          <span className="text-[9px] sm:text-[10px] font-semibold uppercase tracking-wider text-vg-ink-muted mt-1 leading-none truncate">
            Playtime
          </span>
        </div>
      </div>
    </div>
  );
}
