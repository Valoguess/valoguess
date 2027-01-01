"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  Clock,
  Flame,
  Shield,
  Swords,
  Timer,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  MODE_META,
  formatModePrimaryRecord,
  formatSessionCount,
} from "@/lib/stats/modeMeta";
import {
  formatPlaytime,
  type UserCareerStats,
  type UserStatsModeCategory,
} from "@/lib/stats/userStats";

type CategoryFilter = "all" | UserStatsModeCategory;

const CATEGORY_FILTERS: Array<{ id: CategoryFilter; label: string }> = [
  { id: "all", label: "All Modes" },
  { id: "endless", label: "Endless" },
  { id: "daily", label: "Daily" },
  { id: "multiplayer", label: "Party" },
];

interface CareerStatsPanelProps {
  stats: UserCareerStats | null;
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
}

export function CareerStatsPanel({
  stats,
  isLoading,
  error,
  onRetry,
}: CareerStatsPanelProps) {
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("all");

  const sortedModes = useMemo(() => {
    if (!stats) return [];
    const filtered =
      categoryFilter === "all"
        ? stats.modes
        : stats.modes.filter((m) => m.category === categoryFilter);

    return [...filtered].sort((a, b) => {
      if (a.sessions > 0 && b.sessions === 0) return -1;
      if (a.sessions === 0 && b.sessions > 0) return 1;
      if (b.playtimeSec !== a.playtimeSec) return b.playtimeSec - a.playtimeSec;
      if (b.sessions !== a.sessions) return b.sessions - a.sessions;
      return MODE_META[a.mode].label.localeCompare(MODE_META[b.mode].label);
    });
  }, [stats, categoryFilter]);

  const playtimeSegments = useMemo(() => {
    if (!stats || stats.overview.totalPlaytimeSec <= 0) return [];
    const total = stats.overview.totalPlaytimeSec;
    return stats.modes
      .filter((m) => m.playtimeSec > 0)
      .sort((a, b) => b.playtimeSec - a.playtimeSec)
      .map((m) => ({
        mode: m.mode,
        meta: MODE_META[m.mode],
        playtimeSec: m.playtimeSec,
        pct: Math.max(1, Math.round((m.playtimeSec / total) * 100)),
        rawPct: (m.playtimeSec / total) * 100,
      }));
  }, [stats]);

  const bestDailyStreak = useMemo(() => {
    if (!stats) return 0;
    return stats.modes
      .filter((m) => m.category === "daily")
      .reduce((max, m) => Math.max(max, m.bestStreak), 0);
  }, [stats]);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="board-tray p-5 space-y-3">
          <div className="h-4 w-36 rounded bg-vg-surface-alt animate-pulse" />
          <div className="h-3 w-full rounded-full bg-vg-well animate-pulse" />
          <div className="flex gap-4">
            <div className="h-3 w-24 rounded bg-vg-surface-alt animate-pulse" />
            <div className="h-3 w-28 rounded bg-vg-surface-alt animate-pulse" />
            <div className="h-3 w-20 rounded bg-vg-surface-alt animate-pulse" />
          </div>
        </div>
        <div className="board-tray overflow-hidden">
          <div className="p-4 border-b border-vg-line flex items-center justify-between">
            <div className="h-4 w-32 rounded bg-vg-surface-alt animate-pulse" />
            <div className="h-7 w-52 rounded-lg bg-vg-well animate-pulse" />
          </div>
          <div className="divide-y divide-vg-line">
            {Array.from({ length: 5 }).map((_, idx) => (
              <div key={idx} className="px-4 py-3.5 flex items-center justify-between gap-4">
                <div className="h-4 w-36 rounded bg-vg-surface-alt animate-pulse" />
                <div className="h-4 w-16 rounded bg-vg-well animate-pulse" />
                <div className="h-4 w-28 rounded bg-vg-surface-alt animate-pulse hidden sm:block" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="board-tray p-8 text-center space-y-3 border-vg-accent/50">
        <Shield className="h-8 w-8 text-vg-accent mx-auto" />
        <h2 className="font-display text-lg font-extrabold text-vg-ink tracking-tight">
          Could not load career stats
        </h2>
        <p className="text-xs text-vg-ink-muted max-w-md mx-auto">
          {error || "Your stats are temporarily unavailable."}
        </p>
        <button
          type="button"
          onClick={onRetry}
          className="token-btn-red px-5 py-2 font-display text-xs font-extrabold uppercase tracking-wider transition hover:brightness-105 active:translate-y-0.5 cursor-pointer"
        >
          Retry
        </button>
      </div>
    );
  }

  const hasAnyPlay = stats.overview.totalSessions > 0;
  const hasHighlights =
    Boolean(stats.highlights.topRival) ||
    stats.highlights.longestMatchSec > 0 ||
    stats.highlights.awardsCount > 0 ||
    bestDailyStreak > 0;

  return (
    <div className="space-y-4">
      {!hasAnyPlay ? (
        <div className="board-tray p-8 sm:p-10 flex flex-col items-center text-center gap-3">
          <div className="tile-well w-12 h-12 border border-vg-line flex items-center justify-center text-vg-ink-muted">
            <Clock className="h-6 w-6" />
          </div>
          <h2 className="font-display text-xl font-extrabold tracking-tight text-vg-ink">
            No playtime recorded yet
          </h2>
          <p className="text-sm text-vg-ink-muted max-w-md leading-relaxed">
            Play any Solo drill, Daily puzzle, or Party match and your active playtime, personal bests, and mode breakdown will appear here automatically.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
            <Link
              href="/lobby?mode=solo"
              className="token-btn-red inline-flex items-center gap-2 px-5 py-2.5 font-display text-xs font-extrabold uppercase tracking-wider hover:brightness-105 active:translate-y-0.5 transition"
            >
              <span>Play Solo</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/lobby"
              className="token-btn-surface inline-flex items-center gap-2 px-5 py-2.5 font-display text-xs font-extrabold uppercase tracking-wider hover:brightness-105 active:translate-y-0.5 transition"
            >
              <Swords className="h-4 w-4" />
              <span>Start a Party</span>
            </Link>
          </div>
        </div>
      ) : (
        <section className="board-tray p-4 sm:p-5 space-y-3.5">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-sm font-semibold text-vg-ink">
              Playtime by mode
            </h2>
            <span className="font-mono text-sm font-bold text-vg-ink tabular-nums">
              {formatPlaytime(stats.overview.totalPlaytimeSec)}
            </span>
          </div>

          {playtimeSegments.length > 0 ? (
            <>
              <div
                className="h-2.5 w-full rounded-full overflow-hidden flex bg-vg-well border border-vg-line"
                role="img"
                aria-label="Playtime distribution across game modes"
              >
                {playtimeSegments.map((seg) => (
                  <div
                    key={seg.mode}
                    style={{
                      width: `${Math.max(2, seg.rawPct)}%`,
                      backgroundColor: seg.meta.dotColor,
                    }}
                    title={`${seg.meta.label}: ${formatPlaytime(seg.playtimeSec)} (${seg.pct}%)`}
                    className="h-full first:rounded-l-full last:rounded-r-full transition-all"
                  />
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
                {playtimeSegments.map((seg) => (
                  <div key={seg.mode} className="inline-flex items-center gap-1.5">
                    <span
                      className="h-2 w-2 rounded-full shrink-0"
                      style={{ backgroundColor: seg.meta.dotColor }}
                    />
                    <span className="text-vg-ink-soft font-medium">
                      {seg.meta.label}
                    </span>
                    <span className="font-mono text-vg-ink-muted tabular-nums">
                      {formatPlaytime(seg.playtimeSec)}
                    </span>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p className="text-xs text-vg-ink-muted">
              Active playtime is tracked as you submit rounds across Solo and Party modes.
            </p>
          )}
        </section>
      )}

      {hasHighlights && (
        <section className="board-tray overflow-hidden">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-vg-line">
            <div className="px-4 py-3.5 flex items-center gap-3">
              <div className="h-9 w-9 rounded-lg bg-vg-well border border-vg-line flex items-center justify-center text-vg-defense shrink-0">
                <Users className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] font-medium text-vg-ink-muted">
                  Top 1v1 rival
                </div>
                {stats.highlights.topRival ? (
                  <div className="text-sm font-semibold text-vg-ink truncate">
                    {stats.highlights.topRival.name}{" "}
                    <span className="font-mono text-xs text-vg-ink-muted tabular-nums">
                      {stats.highlights.topRival.wins}–{stats.highlights.topRival.losses}
                    </span>
                  </div>
                ) : (
                  <div className="text-sm font-semibold text-vg-ink-muted">—</div>
                )}
              </div>
            </div>

            <div className="px-4 py-3.5 flex items-center gap-3">
              <div className="h-9 w-9 rounded-lg bg-vg-well border border-vg-line flex items-center justify-center text-vg-accent shrink-0">
                <Timer className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] font-medium text-vg-ink-muted">
                  Longest match
                </div>
                <div className="font-mono text-sm font-bold text-vg-ink tabular-nums">
                  {stats.highlights.longestMatchSec > 0
                    ? formatPlaytime(stats.highlights.longestMatchSec)
                    : "—"}
                </div>
              </div>
            </div>

            <div className="px-4 py-3.5 flex items-center gap-3">
              <div className="h-9 w-9 rounded-lg bg-vg-well border border-vg-line flex items-center justify-center text-vg-brass shrink-0">
                <Award className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] font-medium text-vg-ink-muted">
                  Match awards
                </div>
                <div className="font-mono text-sm font-bold text-vg-ink tabular-nums">
                  {stats.highlights.awardsCount}
                </div>
              </div>
            </div>

            <div className="px-4 py-3.5 flex items-center gap-3">
              <div className="h-9 w-9 rounded-lg bg-vg-well border border-vg-line flex items-center justify-center text-vg-mint shrink-0">
                <Flame className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] font-medium text-vg-ink-muted">
                  Best daily streak
                </div>
                <div className="font-mono text-sm font-bold text-vg-ink tabular-nums">
                  {bestDailyStreak > 0 ? `${bestDailyStreak}d` : "—"}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="board-tray overflow-hidden">
        <div className="px-4 py-3.5 border-b border-vg-line flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-vg-ink">
            Mode breakdown
          </h2>

          <div className="flex items-center gap-1 p-1 rounded-lg bg-vg-well border border-vg-line w-fit max-w-full overflow-x-auto">
            {CATEGORY_FILTERS.map((filter) => (
              <button
                key={filter.id}
                type="button"
                onClick={() => setCategoryFilter(filter.id)}
                className={cn(
                  "px-2.5 py-1 rounded-md text-xs font-semibold transition cursor-pointer whitespace-nowrap",
                  categoryFilter === filter.id
                    ? "bg-vg-surface border border-vg-line-strong text-vg-ink shadow-xs"
                    : "border border-transparent text-vg-ink-muted hover:text-vg-ink",
                )}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>

        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-vg-rail/70 border-b border-vg-line text-vg-ink-muted font-medium">
              <tr>
                <th className="px-4 py-2.5">Mode</th>
                <th className="px-4 py-2.5 text-right">Playtime</th>
                <th className="px-4 py-2.5 text-right">Sessions</th>
                <th className="px-4 py-2.5">Best / record</th>
                <th className="px-4 py-2.5 text-right">Play</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-vg-line">
              {sortedModes.map((entry) => {
                const meta = MODE_META[entry.mode];
                const played = entry.sessions > 0;
                return (
                  <tr
                    key={entry.mode}
                    className={cn(
                      "transition",
                      played ? "hover:bg-vg-surface-alt/40" : "opacity-65 hover:opacity-100",
                    )}
                  >
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="h-2.5 w-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: meta.dotColor }}
                        />
                        <span className="font-semibold text-sm text-vg-ink">
                          {meta.label}
                        </span>
                        <span
                          className={cn(
                            "px-1.5 py-0.5 rounded border text-[10px] font-semibold leading-none",
                            meta.badgeClass,
                          )}
                        >
                          {meta.categoryLabel}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-semibold text-vg-ink tabular-nums whitespace-nowrap">
                      {played ? formatPlaytime(entry.playtimeSec) : "—"}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-vg-ink-soft tabular-nums whitespace-nowrap">
                      {played ? formatSessionCount(entry.mode, entry.sessions) : "0"}
                    </td>
                    <td className="px-4 py-3 font-mono text-vg-ink-soft tabular-nums whitespace-nowrap">
                      {formatModePrimaryRecord(entry)}
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <Link
                        href={meta.href}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-vg-ink-muted hover:text-vg-accent transition"
                        aria-label={`Play ${meta.label}`}
                      >
                        <span>{played ? "Play" : "Try"}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="sm:hidden divide-y divide-vg-line">
          {sortedModes.map((entry) => {
            const meta = MODE_META[entry.mode];
            const played = entry.sessions > 0;
            return (
              <Link
                key={entry.mode}
                href={meta.href}
                className={cn(
                  "px-4 py-3 flex items-center justify-between gap-3 transition hover:bg-vg-surface-alt/40",
                  !played && "opacity-70",
                )}
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2 w-2 rounded-full shrink-0"
                      style={{ backgroundColor: meta.dotColor }}
                    />
                    <span className="text-sm font-semibold text-vg-ink truncate">
                      {meta.label}
                    </span>
                    <span
                      className={cn(
                        "px-1.5 py-0.5 rounded border text-[10px] font-semibold leading-none shrink-0",
                        meta.badgeClass,
                      )}
                    >
                      {meta.categoryLabel}
                    </span>
                  </div>
                  <div className="text-xs font-mono text-vg-ink-muted tabular-nums truncate">
                    {formatModePrimaryRecord(entry)}
                  </div>
                </div>
                <div className="text-right shrink-0 space-y-0.5">
                  <div className="font-mono text-xs font-bold text-vg-ink tabular-nums">
                    {played ? formatPlaytime(entry.playtimeSec) : "Try"}
                  </div>
                  <div className="font-mono text-[11px] text-vg-ink-muted tabular-nums">
                    {played ? formatSessionCount(entry.mode, entry.sessions) : "0 played"}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
