"use client";

import { Fragment } from "react";
import { Award, Clock, Flame, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  MODE_META,
  formatModePrimaryRecord,
  formatSessionCount,
} from "@/lib/stats/modeMeta";
import { formatPlaytime, type UserCareerStats } from "@/lib/stats/userStats";

interface AdminUserStatsRowProps {
  colSpan: number;
  userName: string;
  stats: UserCareerStats | null;
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
}

export function AdminUserStatsRow({
  colSpan,
  userName,
  stats,
  isLoading,
  error,
  onRetry,
}: AdminUserStatsRowProps) {
  return (
    <tr className="bg-vg-well/60">
      <td colSpan={colSpan} className="px-4 py-3.5 border-t border-vg-line/70">
        {isLoading ? (
          <div className="space-y-2.5 animate-pulse">
            <div className="h-4 w-64 rounded bg-vg-surface-alt" />
            <div className="h-8 w-full rounded bg-vg-surface-alt" />
          </div>
        ) : error || !stats ? (
          <div className="flex items-center justify-between gap-3 text-xs text-vg-accent">
            <span>{error || `Could not load stats for ${userName}`}</span>
            <button
              type="button"
              onClick={onRetry}
              className="px-2.5 py-1 rounded-md border border-vg-accent/40 bg-vg-surface text-vg-accent font-semibold cursor-pointer hover:brightness-105"
            >
              Retry
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs">
              <span className="inline-flex items-center gap-1.5 text-vg-ink font-semibold">
                <Clock className="h-3.5 w-3.5 text-vg-mint" />
                <span>Total</span>
                <span className="font-mono tabular-nums">
                  {formatPlaytime(stats.overview.totalPlaytimeSec)}
                </span>
              </span>
              <span className="font-mono text-vg-ink-muted tabular-nums">
                Solo {formatPlaytime(stats.overview.soloPlaytimeSec)} · Party{" "}
                {formatPlaytime(stats.overview.multiplayerPlaytimeSec)}
              </span>
              <span className="font-mono text-vg-ink-soft tabular-nums">
                Party W/L: {stats.overview.multiplayerWins} /{" "}
                {stats.overview.multiplayerMatches} (
                {stats.overview.multiplayerWinRatePct}%)
              </span>
              {stats.overview.activeDailyStreak > 0 && (
                <span className="inline-flex items-center gap-1 font-mono text-vg-brass tabular-nums">
                  <Flame className="h-3.5 w-3.5" />
                  <span>{stats.overview.activeDailyStreak}d streak</span>
                </span>
              )}
              {stats.highlights.awardsCount > 0 && (
                <span className="inline-flex items-center gap-1 font-mono text-vg-ink-soft tabular-nums">
                  <Award className="h-3.5 w-3.5 text-vg-brass" />
                  <span>{stats.highlights.awardsCount} awards</span>
                </span>
              )}
              {stats.highlights.topRival && (
                <span className="inline-flex items-center gap-1 text-vg-ink-soft">
                  <Users className="h-3.5 w-3.5 text-vg-defense" />
                  <span>
                    Top rival: {stats.highlights.topRival.name} (
                    {stats.highlights.topRival.wins}–
                    {stats.highlights.topRival.losses})
                  </span>
                </span>
              )}
            </div>

            {stats.overview.totalSessions === 0 ? (
              <p className="text-xs font-mono text-vg-ink-muted">
                No gameplay recorded yet for this account.
              </p>
            ) : (
              <div className="rounded-lg border border-vg-line bg-vg-surface overflow-x-auto">
                <table className="w-full text-left text-[11px]">
                  <thead className="bg-vg-rail/60 border-b border-vg-line text-vg-ink-muted font-medium">
                    <tr>
                      <th className="px-3 py-1.5">Mode</th>
                      <th className="px-3 py-1.5">Type</th>
                      <th className="px-3 py-1.5 text-right">Playtime</th>
                      <th className="px-3 py-1.5 text-right">Sessions</th>
                      <th className="px-3 py-1.5">Record</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-vg-line">
                    {stats.modes
                      .filter((m) => m.sessions > 0)
                      .sort((a, b) => b.playtimeSec - a.playtimeSec || b.sessions - a.sessions)
                      .map((entry) => {
                        const meta = MODE_META[entry.mode];
                        return (
                          <Fragment key={entry.mode}>
                            <tr>
                              <td className="px-3 py-1.5 whitespace-nowrap">
                                <span className="inline-flex items-center gap-1.5 font-semibold text-vg-ink">
                                  <span
                                    className="h-2 w-2 rounded-full shrink-0"
                                    style={{ backgroundColor: meta.dotColor }}
                                  />
                                  <span>{meta.label}</span>
                                </span>
                              </td>
                              <td className="px-3 py-1.5 whitespace-nowrap">
                                <span
                                  className={cn(
                                    "px-1.5 py-0.5 rounded border text-[9px] font-semibold leading-none",
                                    meta.badgeClass,
                                  )}
                                >
                                  {meta.categoryLabel}
                                </span>
                              </td>
                              <td className="px-3 py-1.5 text-right font-mono font-semibold text-vg-ink tabular-nums whitespace-nowrap">
                                {formatPlaytime(entry.playtimeSec)}
                              </td>
                              <td className="px-3 py-1.5 text-right font-mono text-vg-ink-soft tabular-nums whitespace-nowrap">
                                {formatSessionCount(entry.mode, entry.sessions)}
                              </td>
                              <td className="px-3 py-1.5 font-mono text-vg-ink-soft tabular-nums whitespace-nowrap">
                                {formatModePrimaryRecord(entry)}
                              </td>
                            </tr>
                          </Fragment>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </td>
    </tr>
  );
}
