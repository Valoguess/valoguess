import { Swords, Users } from "lucide-react";
import { getPublicStats } from "@/services/stats";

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

  return (
    <div
      aria-label="Community stats"
      className="w-full max-w-[400px] mt-3 rounded-xl border border-vg-line bg-vg-surface/85 px-4 py-2.5 grid grid-cols-2 divide-x divide-vg-line shadow-[0_3px_0_var(--vg-card-edge)]"
    >
      <div className="flex items-center justify-center gap-2.5 pr-3">
        <div className="h-8 w-8 rounded-lg bg-vg-accent/12 border border-vg-accent/25 flex items-center justify-center shrink-0">
          <Users className="h-4 w-4 text-vg-accent" />
        </div>
        <div className="flex flex-col min-w-0">
          <span className="font-display text-base sm:text-lg font-black tabular-nums text-vg-ink leading-none">
            {stats.totalUsers.toLocaleString("en-US")}
          </span>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-vg-ink-muted mt-1 leading-none">
            Total Players
          </span>
        </div>
      </div>

      <div className="flex items-center justify-center gap-2.5 pl-3">
        <div className="h-8 w-8 rounded-lg bg-vg-mint/12 border border-vg-mint/25 flex items-center justify-center shrink-0">
          <Swords className="h-4 w-4 text-vg-mint" />
        </div>
        <div className="flex flex-col min-w-0">
          <span className="font-display text-base sm:text-lg font-black tabular-nums text-vg-ink leading-none">
            {stats.totalGames.toLocaleString("en-US")}
          </span>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-vg-ink-muted mt-1 leading-none">
            Games Played
          </span>
        </div>
      </div>
    </div>
  );
}
