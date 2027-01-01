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
      className="w-full max-w-[400px] mt-3 rounded-xl border border-vg-line bg-vg-surface/85 px-1 py-2.5 grid grid-cols-3 divide-x divide-vg-line shadow-[0_3px_0_var(--vg-card-edge)]"
    >
      <div className="flex flex-col items-center justify-center text-center px-2 min-w-0">
        <div className="flex items-center justify-center gap-1.5 min-w-0">
          <Users className="h-3.5 w-3.5 text-vg-accent shrink-0" />
          <span className="font-display text-sm sm:text-base font-black tabular-nums text-vg-ink leading-none whitespace-nowrap">
            {stats.totalUsers.toLocaleString("en-US")}
          </span>
        </div>
        <span className="text-[11px] font-medium text-vg-ink-muted mt-1 leading-none whitespace-nowrap">
          Players
        </span>
      </div>

      <div
        title={gamesTooltip}
        className="flex flex-col items-center justify-center text-center px-2 min-w-0"
      >
        <div className="flex items-center justify-center gap-1.5 min-w-0">
          <Swords className="h-3.5 w-3.5 text-vg-mint shrink-0" />
          <span className="font-display text-sm sm:text-base font-black tabular-nums text-vg-ink leading-none whitespace-nowrap">
            {stats.totalGames.toLocaleString("en-US")}
          </span>
        </div>
        <span className="text-[11px] font-medium text-vg-ink-muted mt-1 leading-none whitespace-nowrap">
          Games played
        </span>
      </div>

      <div className="flex flex-col items-center justify-center text-center px-2 min-w-0">
        <div className="flex items-center justify-center gap-1.5 min-w-0">
          <Clock className="h-3.5 w-3.5 text-vg-brass shrink-0" />
          <span className="font-display text-sm sm:text-base font-black tabular-nums text-vg-ink leading-none whitespace-nowrap">
            {formatCompactPlaytime(stats.totalPlaytimeSec)}
          </span>
        </div>
        <span className="text-[11px] font-medium text-vg-ink-muted mt-1 leading-none whitespace-nowrap">
          Playtime
        </span>
      </div>
    </div>
  );
}
