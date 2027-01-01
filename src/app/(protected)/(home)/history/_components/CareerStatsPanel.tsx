"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  ChevronRight,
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
  formatModeSecondaryMeta,
  getPlaytimeRankColor,
} from "@/lib/stats/modeMeta";
import { formatPlaytime, type UserCareerStats } from "@/lib/stats/userStats";

type LedgerFilter = "all" | "solo" | "party";

const LEDGER_FILTERS: Array<{ id: LedgerFilter; label: string }> = [
  { id: "all", label: "All" },
  { id: "solo", label: "Solo" },
  { id: "party", label: "Party" },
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
  const [ledgerFilter, setLedgerFilter] = useState<LedgerFilter>("all");

  const { playedModes, unplayedModes } = useMemo(() => {
    if (!stats) return { playedModes: [], unplayedModes: [] };
    const filtered = stats.modes.filter((m) => {
      if (ledgerFilter === "all") return true;
      if (ledgerFilter === "party") return m.category === "multiplayer";
      return m.category === "endless" || m.category === "daily";
    });

    const played = filtered
      .filter((m) => m.sessions > 0)
      .sort((a, b) => {
        if (b.playtimeSec !== a.playtimeSec) return b.playtimeSec - a.playtimeSec;
        if (b.sessions !== a.sessions) return b.sessions - a.sessions;
        return MODE_META[a.mode].label.localeCompare(MODE_META[b.mode].label);
      });

    const unplayed = filtered
      .filter((m) => m.sessions === 0)
      .sort((a, b) =>
        MODE_META[a.mode].label.localeCompare(MODE_META[b.mode].label),
      );

    return { playedModes: played, unplayedModes: unplayed };
  }, [stats, ledgerFilter]);

  const playtimeSegments = useMemo(() => {
    if (!stats || stats.overview.totalPlaytimeSec <= 0) return [];
    const total = stats.overview.totalPlaytimeSec;
    return stats.modes
      .filter((m) => m.playtimeSec > 0)
      .sort((a, b) => {
        if (b.playtimeSec !== a.playtimeSec) return b.playtimeSec - a.playtimeSec;
        if (b.sessions !== a.sessions) return b.sessions - a.sessions;
        return MODE_META[a.mode].label.localeCompare(MODE_META[b.mode].label);
      })
      .map((m, index) => ({
        mode: m.mode,
        meta: MODE_META[m.mode],
        color: getPlaytimeRankColor(index),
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

  const totalPlaytimeSec = stats?.overview.totalPlaytimeSec ?? 0;

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="board-tray p-5 space-y-3">
          <div className="h-4 w-36 rounded bg-vg-surface-alt animate-pulse" />
          <div className="h-2.5 w-full rounded-full bg-vg-well animate-pulse" />
          <div className="flex gap-4">
            <div className="h-3 w-24 rounded bg-vg-surface-alt animate-pulse" />
            <div className="h-3 w-28 rounded bg-vg-surface-alt animate-pulse" />
          </div>
        </div>
        <div className="board-tray overflow-hidden">
          <div className="px-4 py-3.5 border-b border-vg-line flex items-center justify-between">
            <div className="h-4 w-24 rounded bg-vg-surface-alt animate-pulse" />
            <div className="h-7 w-40 rounded-lg bg-vg-well animate-pulse" />
          </div>
          <div className="divide-y divide-vg-line">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div key={idx} className="px-4 py-4 flex items-center justify-between gap-4">
                <div className="space-y-2">
                  <div className="h-4 w-32 rounded bg-vg-surface-alt animate-pulse" />
                  <div className="h-3 w-24 rounded bg-vg-well animate-pulse" />
                </div>
                <div className="h-4 w-20 rounded bg-vg-surface-alt animate-pulse" />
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
        <section className="board-tray p-4 sm:p-5 space-y-3">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-sm font-semibold text-vg-ink">
              Playtime by mode
            </h2>
            <span className="font-mono text-sm font-bold text-vg-ink tabular-nums">
              {formatPlaytime(totalPlaytimeSec)}
            </span>
          </div>

          {playtimeSegments.length > 0 ? (
            <>
              <div
                className="h-2 w-full rounded-full overflow-hidden flex bg-vg-well"
                role="img"
                aria-label="Playtime distribution across game modes"
              >
                {playtimeSegments.map((seg) => (
                  <div
                    key={seg.mode}
                    style={{
                      width: `${Math.max(2, seg.rawPct)}%`,
                      backgroundColor: seg.color,
                    }}
                    title={`${seg.meta.label}: ${formatPlaytime(seg.playtimeSec)} (${seg.pct}%)`}
                    className="h-full first:rounded-l-full last:rounded-r-full transition-all"
                  />
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs">
                {playtimeSegments.map((seg) => (
                  <div key={seg.mode} className="inline-flex items-center gap-2">
                    <span
                      className="h-2 w-2 rounded-[2px] shrink-0"
                      style={{ backgroundColor: seg.color }}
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
              <div className="h-9 w-9 rounded-lg bg-vg-well border border-vg-line flex items-center justify-center text-vg-ink-muted shrink-0">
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
              <div className="h-9 w-9 rounded-lg bg-vg-well border border-vg-line flex items-center justify-center text-vg-ink-muted shrink-0">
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
              <div className="h-9 w-9 rounded-lg bg-vg-well border border-vg-line flex items-center justify-center text-vg-ink-muted shrink-0">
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
              <div className="h-9 w-9 rounded-lg bg-vg-well border border-vg-line flex items-center justify-center text-vg-ink-muted shrink-0">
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
        <div className="px-4 py-3.5 border-b border-vg-line flex items-center justify-between gap-3">
          <h2 className="text-sm font-semibold text-vg-ink">
            Modes
          </h2>

          <div className="flex items-center gap-1 p-1 rounded-lg bg-vg-well border border-vg-line">
            {LEDGER_FILTERS.map((filter) => (
              <button
                key={filter.id}
                type="button"
                onClick={() => setLedgerFilter(filter.id)}
                className={cn(
                  "px-2.5 py-1 rounded-md text-xs font-semibold transition cursor-pointer whitespace-nowrap",
                  ledgerFilter === filter.id
                    ? "bg-vg-surface border border-vg-line-strong text-vg-ink shadow-xs"
                    : "border border-transparent text-vg-ink-muted hover:text-vg-ink",
                )}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>

        {playedModes.length === 0 ? (
          <div className="px-4 py-6 text-sm text-vg-ink-muted">
            {ledgerFilter === "party"
              ? "No party matches played yet."
              : ledgerFilter === "solo"
                ? "No solo modes played yet."
                : "No modes played yet."}
          </div>
        ) : (
          <div className="divide-y divide-vg-line">
            {playedModes.map((entry, index) => {
              const meta = MODE_META[entry.mode];
              const sharePct =
                totalPlaytimeSec > 0
                  ? Math.max(2, Math.round((entry.playtimeSec / totalPlaytimeSec) * 100))
                  : 0;
              return (
                <Link
                  key={entry.mode}
                  href={meta.href}
                  className="px-4 py-3.5 flex items-center justify-between gap-4 hover:bg-vg-surface-alt/45 transition group"
                >
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                      <span className="text-sm sm:text-[15px] font-semibold text-vg-ink">
                        {meta.label}
                      </span>
                      <span className="text-xs text-vg-ink-muted">
                        {formatModeSecondaryMeta(entry)}
                      </span>
                    </div>

                    <div className="h-1 w-full max-w-xs rounded-full overflow-hidden bg-vg-well">
                      <div
                        style={{
                          width: `${sharePct}%`,
                          backgroundColor:
                            index === 0 ? "#E8454E" : "var(--vg-ink-muted)",
                          opacity: index === 0 ? 1 : 0.45,
                        }}
                        className="h-full rounded-full"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
                    <div className="text-right space-y-0.5">
                      <div className="font-mono text-xs sm:text-sm font-bold text-vg-ink tabular-nums whitespace-nowrap">
                        {formatModePrimaryRecord(entry)}
                      </div>
                      <div className="font-mono text-[11px] text-vg-ink-muted tabular-nums whitespace-nowrap">
                        {formatPlaytime(entry.playtimeSec)}
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-vg-ink-muted group-hover:text-vg-ink group-hover:translate-x-0.5 transition-all shrink-0" />
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {unplayedModes.length > 0 && (
          <div className="px-4 py-3 border-t border-vg-line bg-vg-rail/45 flex flex-wrap items-center gap-2">
            <span className="text-xs text-vg-ink-muted mr-1">
              Not played yet
            </span>
            {unplayedModes.map((entry) => {
              const meta = MODE_META[entry.mode];
              return (
                <Link
                  key={entry.mode}
                  href={meta.href}
                  className="px-2.5 py-1 rounded-md border border-vg-line bg-vg-surface hover:border-vg-line-strong text-xs font-medium text-vg-ink-soft hover:text-vg-ink transition whitespace-nowrap"
                >
                  {meta.label}
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
