"use client";

import { useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Clock,
  Crosshair,
  Disc3,
  Gamepad2,
  Search,
  Timer,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type {
  AdminDateRangeQuery,
  AdminMatchesData,
  AdminMatchesQuery,
} from "@/actions/admin";
import { AdminDateRangeBar } from "./AdminDateRangeBar";

interface AdminMatchesTabProps {
  data: AdminMatchesData | null;
  error: string | null;
  query: AdminMatchesQuery;
  isLoading: boolean;
  onQueryChange: (next: AdminMatchesQuery) => void;
  onRetry: () => void;
}

type ModeFilter = "all" | "GUESS_AGENT" | "THIRD_WHEEL" | "CALLOUTS";

const MODE_OPTIONS: Array<{ id: ModeFilter; label: string }> = [
  { id: "all", label: "All" },
  { id: "GUESS_AGENT", label: "Guess Agent" },
  { id: "THIRD_WHEEL", label: "Third Wheel" },
  { id: "CALLOUTS", label: "Callouts" },
];

function formatDuration(sec: number | null): string {
  if (sec == null) return "—";
  const mins = Math.floor(sec / 60);
  const rem = sec % 60;
  return `${mins}m ${String(rem).padStart(2, "0")}s`;
}

function formatPlayedAt(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function AdminMatchesTab({
  data,
  error,
  query,
  isLoading,
  onQueryChange,
  onRetry,
}: AdminMatchesTabProps) {
  const [modeFilter, setModeFilter] = useState<ModeFilter>("all");
  const [search, setSearch] = useState("");

  const sortBy = query.sortBy ?? "played";
  const sortDir = query.sortDir ?? "desc";
  const dateRange: AdminDateRangeQuery = query.dateRange ?? { preset: "lifetime" };

  const toggleSort = (column: "played" | "duration") => {
    const nextDir = sortBy === column ? (sortDir === "desc" ? "asc" : "desc") : "desc";
    onQueryChange({ ...query, sortBy: column, sortDir: nextDir });
  };

  const filteredMatches = useMemo(() => {
    const rows = data?.matches ?? [];
    const q = search.trim().toLowerCase();
    const filtered = rows.filter((row) => {
      if (modeFilter !== "all" && row.mode !== modeFilter) return false;
      if (!q) return true;
      return (
        row.id.toLowerCase().includes(q) ||
        row.winnerLabel.toLowerCase().includes(q) ||
        row.players.some((p) => p.name.toLowerCase().includes(q))
      );
    });

    return [...filtered].sort((a, b) => {
      const mul = sortDir === "asc" ? 1 : -1;
      if (sortBy === "duration") {
        if (a.durationSec == null && b.durationSec == null) {
          return b.createdAt.localeCompare(a.createdAt);
        }
        if (a.durationSec == null) return 1;
        if (b.durationSec == null) return -1;
        return (a.durationSec - b.durationSec) * mul;
      }
      return a.createdAt.localeCompare(b.createdAt) * mul;
    });
  }, [data?.matches, modeFilter, search, sortBy, sortDir]);

  const stats = data?.stats;

  return (
    <div className="space-y-5">
      {error && (
        <div className="board-tray border-vg-accent/50 p-4 text-sm text-vg-accent flex items-center justify-between gap-3">
          <span>{error}</span>
          <button
            type="button"
            onClick={onRetry}
            className="token-btn-red px-3 py-1.5 text-xs font-display font-bold uppercase tracking-wider cursor-pointer shrink-0"
          >
            Retry
          </button>
        </div>
      )}

      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <MatchStatCard
          icon={<Gamepad2 className="h-4 w-4 text-vg-accent" />}
          label="Total Matches"
          value={stats ? String(stats.total) : "—"}
          active={modeFilter === "all"}
          onClick={() => setModeFilter("all")}
        />
        <MatchStatCard
          icon={<Crosshair className="h-4 w-4 text-vg-mint" />}
          label="Guess the Agent"
          value={stats ? String(stats.guessAgent) : "—"}
          active={modeFilter === "GUESS_AGENT"}
          onClick={() => setModeFilter("GUESS_AGENT")}
        />
        <MatchStatCard
          icon={<Disc3 className="h-4 w-4 text-vg-brass" />}
          label="Third Wheel"
          value={stats ? String(stats.thirdWheel) : "—"}
          active={modeFilter === "THIRD_WHEEL"}
          onClick={() => setModeFilter("THIRD_WHEEL")}
        />
        <MatchStatCard
          icon={<Users className="h-4 w-4 text-vg-defense" />}
          label="Callouts"
          value={stats ? String(stats.callouts) : "—"}
          active={modeFilter === "CALLOUTS"}
          onClick={() => setModeFilter("CALLOUTS")}
        />
        <MatchStatCard
          icon={<Clock className="h-4 w-4 text-vg-brass" />}
          label="Matches (24h / 7d)"
          value={stats ? `${stats.last24h} / ${stats.last7d}` : "—"}
        />
        <MatchStatCard
          icon={<Timer className="h-4 w-4 text-vg-ink-soft" />}
          label="Avg Duration"
          value={stats ? formatDuration(stats.avgDurationSec) : "—"}
        />
      </section>

      <section className="board-tray overflow-hidden">
        <div className="p-4 border-b border-vg-line flex flex-col gap-3">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex items-center gap-2 flex-wrap">
              <Gamepad2 className="h-4 w-4 text-vg-defense" />
              <h2 className="font-display text-sm font-extrabold uppercase tracking-wider text-vg-ink">
                Matches ({filteredMatches.length})
              </h2>
              {stats && stats.total > (data?.matches.length ?? 0) && (
                <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-vg-surface-alt text-vg-ink-muted border border-vg-line">
                  Showing {data?.matches.length ?? 0} of {stats.total}
                </span>
              )}
            </div>

            <AdminDateRangeBar
              value={dateRange}
              isLoading={isLoading}
              onChange={(nextDateRange) =>
                onQueryChange({ ...query, dateRange: nextDateRange })
              }
            />
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-vg-line/60">
            <div className="flex items-center gap-1 bg-vg-well p-1 rounded-lg border border-vg-line overflow-x-auto max-w-full">
              {MODE_OPTIONS.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setModeFilter(option.id)}
                  className={cn(
                    "px-2.5 py-1 rounded-md text-[11px] font-display font-bold uppercase tracking-wider transition cursor-pointer whitespace-nowrap shrink-0",
                    modeFilter === option.id
                      ? "bg-vg-accent text-[#FAF7F0]"
                      : "text-vg-ink-muted hover:text-vg-ink",
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-auto">
              <Search className="h-3.5 w-3.5 text-vg-ink-muted absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search player or match id..."
                className="pl-8 pr-3 h-8 rounded-lg bg-vg-well border border-vg-line text-xs text-vg-ink placeholder:text-vg-ink-muted outline-none focus:border-vg-accent w-full sm:w-60"
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-vg-rail/80 border-b border-vg-line text-vg-ink-muted font-display uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-4 py-2.5">Mode</th>
                <th className="px-4 py-2.5">Players</th>
                <th className="px-4 py-2.5">Result</th>
                <th
                  className="px-4 py-2.5"
                  aria-sort={
                    sortBy === "duration"
                      ? sortDir === "asc"
                        ? "ascending"
                        : "descending"
                      : "none"
                  }
                >
                  <button
                    type="button"
                    onClick={() => toggleSort("duration")}
                    className={cn(
                      "inline-flex items-center gap-1 uppercase tracking-wider cursor-pointer hover:text-vg-ink transition",
                      sortBy === "duration" && "text-vg-ink",
                    )}
                  >
                    <span>Duration</span>
                    <SortIcon active={sortBy === "duration"} dir={sortDir} />
                  </button>
                </th>
                <th
                  className="px-4 py-2.5"
                  aria-sort={
                    sortBy === "played"
                      ? sortDir === "asc"
                        ? "ascending"
                        : "descending"
                      : "none"
                  }
                >
                  <button
                    type="button"
                    onClick={() => toggleSort("played")}
                    className={cn(
                      "inline-flex items-center gap-1 uppercase tracking-wider cursor-pointer hover:text-vg-ink transition",
                      sortBy === "played" && "text-vg-ink",
                    )}
                  >
                    <span>Played</span>
                    <SortIcon active={sortBy === "played"} dir={sortDir} />
                  </button>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-vg-line">
              {filteredMatches.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-vg-ink-muted font-mono">
                    No matches found
                  </td>
                </tr>
              ) : (
                filteredMatches.map((match) => (
                  <tr key={match.id} className="hover:bg-vg-surface-alt/40 transition">
                    <td className="px-4 py-2.5 whitespace-nowrap">
                      <span
                        className={cn(
                          "inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-display font-bold uppercase border",
                          match.mode === "CALLOUTS"
                            ? "bg-vg-defense-bg text-vg-defense border-vg-defense/30"
                            : match.mode === "THIRD_WHEEL"
                              ? "bg-vg-brass/20 text-vg-brass border-vg-brass/40"
                              : "bg-vg-mint-bg text-vg-mint border-vg-mint/30",
                        )}
                      >
                        {match.mode === "CALLOUTS"
                          ? "Callouts"
                          : match.mode === "THIRD_WHEEL"
                            ? "Third Wheel"
                            : "Guess Agent"}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-vg-ink max-w-[320px]">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="truncate font-medium">
                          {match.players.length > 0
                            ? match.players.map((p) => p.name).join(", ")
                            : "—"}
                        </span>
                        <span className="font-mono text-[10px] text-vg-ink-muted shrink-0">
                          {match.playerCount}p
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-2.5 font-display font-bold text-vg-ink whitespace-nowrap">
                      {match.winnerLabel}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-vg-ink-soft tabular-nums whitespace-nowrap">
                      {formatDuration(match.durationSec)}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-vg-ink-muted whitespace-nowrap">
                      {formatPlayedAt(match.createdAt)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function SortIcon({ active, dir }: { active: boolean; dir: "asc" | "desc" }) {
  if (!active) return <ArrowUpDown className="h-3 w-3 opacity-50" />;
  return dir === "asc" ? (
    <ArrowUp className="h-3 w-3 text-vg-accent" />
  ) : (
    <ArrowDown className="h-3 w-3 text-vg-accent" />
  );
}

function MatchStatCard({
  icon,
  label,
  value,
  active,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  active?: boolean;
  onClick?: () => void;
}) {
  const baseClass = cn(
    "board-tray p-3.5 flex flex-col gap-1.5 text-left transition",
    onClick && "cursor-pointer hover:border-vg-line-strong",
    active && "ring-1 ring-vg-accent border-vg-accent/60",
  );

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={baseClass}>
        <div className="flex items-center gap-1.5 text-[10px] font-display font-bold uppercase tracking-wider text-vg-ink-muted">
          {icon}
          <span>{label}</span>
        </div>
        <span className="font-mono text-lg font-bold text-vg-ink tabular-nums leading-none">
          {value}
        </span>
      </button>
    );
  }

  return (
    <div className={baseClass}>
      <div className="flex items-center gap-1.5 text-[10px] font-display font-bold uppercase tracking-wider text-vg-ink-muted">
        {icon}
        <span>{label}</span>
      </div>
      <span className="font-mono text-lg font-bold text-vg-ink tabular-nums leading-none">
        {value}
      </span>
    </div>
  );
}
