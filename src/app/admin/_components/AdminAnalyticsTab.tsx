"use client";

import {
  Activity,
  BarChart3,
  Gamepad2,
  Repeat,
  UserCheck,
  Users,
} from "lucide-react";
import type { AdminAnalyticsData } from "@/actions/admin";

interface AdminAnalyticsTabProps {
  data: AdminAnalyticsData | null;
  error: string | null;
  onRetry: () => void;
}

function formatDayLabel(isoDay: string): string {
  const date = new Date(`${isoDay}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return isoDay;
  return date.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

export function AdminAnalyticsTab({
  data,
  error,
  onRetry,
}: AdminAnalyticsTabProps) {
  const summary = data?.summary;
  const daily = data?.daily ?? [];
  const maxMatches = Math.max(1, ...daily.map((d) => d.matches));
  const maxActive = Math.max(1, ...daily.map((d) => d.activePlayers));

  return (
    <div className="space-y-6">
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

      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <AnalyticsStatCard
          icon={<Activity className="h-4 w-4 text-vg-mint" />}
          label="Active (24h)"
          value={summary ? String(summary.dau24h) : "—"}
        />
        <AnalyticsStatCard
          icon={<Users className="h-4 w-4 text-vg-defense" />}
          label="Active (7d)"
          value={summary ? String(summary.wau7d) : "—"}
        />
        <AnalyticsStatCard
          icon={<Repeat className="h-4 w-4 text-vg-accent" />}
          label="Returning (2+ days)"
          value={
            summary
              ? `${summary.returningPlayers} / ${summary.totalActivePlayers}`
              : "—"
          }
        />
        <AnalyticsStatCard
          icon={<UserCheck className="h-4 w-4 text-vg-brass" />}
          label="Account Conv."
          value={summary ? `${summary.signedUpConversionPct}%` : "—"}
        />
        <AnalyticsStatCard
          icon={<Gamepad2 className="h-4 w-4 text-vg-ink-soft" />}
          label="Matches / Player"
          value={summary ? String(summary.avgMatchesPerActivePlayer7d) : "—"}
        />
      </section>

      <section className="board-tray overflow-hidden">
        <div className="p-4 border-b border-vg-line flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-vg-accent" />
            <h2 className="font-display text-sm font-extrabold uppercase tracking-wider text-vg-ink">
              7-Day Activity (UTC)
            </h2>
          </div>
          <div className="flex items-center gap-3 text-[11px] font-medium text-vg-ink-muted">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-vg-defense" />
              Active Players
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-vg-accent" />
              Matches
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-vg-rail/80 border-b border-vg-line text-vg-ink-muted font-display uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-4 py-2.5">Day</th>
                <th className="px-4 py-2.5">Signups</th>
                <th className="px-4 py-2.5 min-w-[160px]">Active Players</th>
                <th className="px-4 py-2.5">Guess Agent</th>
                <th className="px-4 py-2.5">Callouts</th>
                <th className="px-4 py-2.5 min-w-[160px]">Total Matches</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-vg-line">
              {daily.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-8 text-center text-vg-ink-muted font-mono"
                  >
                    No activity data yet
                  </td>
                </tr>
              ) : (
                daily.map((row) => {
                  const activePct = Math.round((row.activePlayers / maxActive) * 100);
                  const matchesPct = Math.round((row.matches / maxMatches) * 100);
                  return (
                    <tr
                      key={row.day}
                      className="hover:bg-vg-surface-alt/40 transition"
                    >
                      <td className="px-4 py-2.5 font-display font-bold text-vg-ink whitespace-nowrap">
                        {formatDayLabel(row.day)}
                      </td>
                      <td className="px-4 py-2.5 font-mono text-vg-ink-soft tabular-nums whitespace-nowrap">
                        {row.signups}
                      </td>
                      <td className="px-4 py-2.5 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-vg-defense tabular-nums w-8">
                            {row.activePlayers}
                          </span>
                          <div className="flex-1 h-2 rounded-full bg-vg-well overflow-hidden min-w-[72px]">
                            <div
                              className="h-full rounded-full bg-vg-defense transition-all"
                              style={{ width: `${activePct}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-2.5 font-mono text-vg-mint tabular-nums whitespace-nowrap">
                        {row.guessAgent}
                      </td>
                      <td className="px-4 py-2.5 font-mono text-vg-defense tabular-nums whitespace-nowrap">
                        {row.callouts}
                      </td>
                      <td className="px-4 py-2.5 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-vg-accent tabular-nums w-8">
                            {row.matches}
                          </span>
                          <div className="flex-1 h-2 rounded-full bg-vg-well overflow-hidden min-w-[72px]">
                            <div
                              className="h-full rounded-full bg-vg-accent transition-all"
                              style={{ width: `${matchesPct}%` }}
                            />
                          </div>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function AnalyticsStatCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="board-tray p-3.5 flex flex-col gap-1.5">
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
