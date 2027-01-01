"use client";

import { RefreshCw, Send } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import type { AdminAuthType } from "@/actions/admin";
import {
  MODE_META,
  formatModePrimaryRecord,
  formatSessionCount,
} from "@/lib/stats/modeMeta";
import { formatPlaytime, type UserCareerStats } from "@/lib/stats/userStats";

export interface AdminStatsTarget {
  id: string;
  name: string;
  username: string;
  email: string;
  authType: AdminAuthType;
  createdAt: string;
}

interface AdminUserStatsDialogProps {
  account: AdminStatsTarget | null;
  stats: UserCareerStats | null;
  isLoading: boolean;
  error: string | null;
  onClose: () => void;
  onRefresh: (userId: string) => void;
  onMessage: (account: AdminStatsTarget) => void;
}

function formatShortJoined(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function StatsAuthBadge({ authType }: { authType: AdminAuthType }) {
  if (authType === "google") {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-display font-bold uppercase bg-vg-defense-bg text-vg-defense border border-vg-defense/30 shrink-0">
        Google
      </span>
    );
  }
  if (authType === "email") {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-display font-bold uppercase bg-vg-mint-bg text-vg-mint border border-vg-mint/30 shrink-0">
        Email
      </span>
    );
  }
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-display font-bold uppercase bg-vg-surface-alt text-vg-ink-muted border border-vg-line shrink-0">
      Guest
    </span>
  );
}

export function AdminUserStatsDialog({
  account,
  stats,
  isLoading,
  error,
  onClose,
  onRefresh,
  onMessage,
}: AdminUserStatsDialogProps) {
  const soloTotal = stats
    ? stats.overview.endlessRuns + stats.overview.dailyAttempts
    : 0;
  const favoriteMeta = stats?.highlights.favoriteMode
    ? MODE_META[stats.highlights.favoriteMode]
    : null;
  const topRival = stats?.highlights.topRival ?? null;
  const activeModes = stats
    ? [...stats.modes]
        .filter((m) => m.sessions > 0)
        .sort(
          (a, b) => b.playtimeSec - a.playtimeSec || b.sessions - a.sessions,
        )
    : [];

  return (
    <Dialog
      open={Boolean(account)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="board-tray text-vg-ink sm:max-w-2xl w-[calc(100vw-2rem)] p-0 gap-0 overflow-hidden shadow-2xl">
        <div className="px-5 pt-5 pb-4 border-b border-vg-line">
          <DialogTitle className="font-display text-lg font-extrabold tracking-tight text-vg-ink flex items-center gap-2 pr-8 min-w-0">
            <span className="truncate">{account?.name}</span>
            {account && <StatsAuthBadge authType={account.authType} />}
          </DialogTitle>
          {account && (
            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-vg-ink-muted font-mono">
              <span>@{account.username}</span>
              <span aria-hidden="true">·</span>
              <span className={cn(account.authType === "guest" && "italic font-body")}>
                {account.authType === "guest" ? "Guest session" : account.email}
              </span>
              <span aria-hidden="true">·</span>
              <span>Joined {formatShortJoined(account.createdAt)}</span>
            </div>
          )}
        </div>

        <div className="max-h-[70vh] overflow-y-auto">
          {isLoading && !stats ? (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 divide-x divide-vg-line border-b border-vg-line bg-vg-rail/45 animate-pulse">
                {Array.from({ length: 4 }).map((_, idx) => (
                  <div key={idx} className="px-4 py-3.5 space-y-2">
                    <div className="h-3 w-20 rounded bg-vg-surface-alt" />
                    <div className="h-5 w-16 rounded bg-vg-surface-alt" />
                    <div className="h-2.5 w-24 rounded bg-vg-surface-alt" />
                  </div>
                ))}
              </div>
              <div className="px-5 py-4 space-y-2.5 animate-pulse">
                {Array.from({ length: 4 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="h-9 w-full rounded-lg bg-vg-surface-alt"
                  />
                ))}
              </div>
            </>
          ) : error && !stats ? (
            <div className="px-5 py-10 text-center space-y-3">
              <p className="text-sm text-vg-accent">{error}</p>
              {account && (
                <button
                  type="button"
                  onClick={() => onRefresh(account.id)}
                  className="token-btn-red px-4 py-1.5 text-xs font-semibold cursor-pointer hover:brightness-105"
                >
                  Retry
                </button>
              )}
            </div>
          ) : stats ? (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 divide-x divide-vg-line border-b border-vg-line bg-vg-rail/45">
                <div className="px-4 py-3.5 space-y-0.5">
                  <div className="text-[11px] font-medium text-vg-ink-muted">
                    Total playtime
                  </div>
                  <div className="font-mono text-lg font-bold text-vg-ink tabular-nums leading-tight">
                    {formatPlaytime(stats.overview.totalPlaytimeSec)}
                  </div>
                  <div className="font-mono text-[11px] text-vg-ink-muted tabular-nums truncate">
                    Solo {formatPlaytime(stats.overview.soloPlaytimeSec)} · Party{" "}
                    {formatPlaytime(stats.overview.multiplayerPlaytimeSec)}
                  </div>
                </div>

                <div className="px-4 py-3.5 space-y-0.5">
                  <div className="text-[11px] font-medium text-vg-ink-muted">
                    Total sessions
                  </div>
                  <div className="font-mono text-lg font-bold text-vg-ink tabular-nums leading-tight">
                    {stats.overview.totalSessions}
                  </div>
                  <div className="font-mono text-[11px] text-vg-ink-muted tabular-nums truncate">
                    {soloTotal} solo · {stats.overview.multiplayerMatches} party
                  </div>
                </div>

                <div className="px-4 py-3.5 space-y-0.5">
                  <div className="text-[11px] font-medium text-vg-ink-muted">
                    Party win rate
                  </div>
                  <div className="font-mono text-lg font-bold text-vg-ink tabular-nums leading-tight">
                    {stats.overview.multiplayerMatches > 0
                      ? `${stats.overview.multiplayerWinRatePct}%`
                      : "—"}
                  </div>
                  <div className="font-mono text-[11px] text-vg-ink-muted tabular-nums truncate">
                    {stats.overview.multiplayerWins} /{" "}
                    {stats.overview.multiplayerMatches} won
                  </div>
                </div>

                <div className="px-4 py-3.5 space-y-0.5">
                  <div className="text-[11px] font-medium text-vg-ink-muted">
                    Daily streak
                  </div>
                  <div className="font-mono text-lg font-bold text-vg-mint tabular-nums leading-tight">
                    {stats.overview.activeDailyStreak}d
                  </div>
                  <div className="font-mono text-[11px] text-vg-ink-muted tabular-nums truncate">
                    {stats.overview.dailyWins} wins
                    {stats.highlights.awardsCount > 0
                      ? ` · ${stats.highlights.awardsCount} awards`
                      : ""}
                  </div>
                </div>
              </div>

              {(favoriteMeta || topRival) && (
                <div className="px-5 py-2.5 border-b border-vg-line bg-vg-well/40 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-vg-ink-soft">
                  {favoriteMeta && (
                    <span>
                      Favorite mode:{" "}
                      <span className="font-semibold text-vg-ink">
                        {favoriteMeta.label}
                      </span>
                    </span>
                  )}
                  {topRival && (
                    <span>
                      Top rival:{" "}
                      <span className="font-semibold text-vg-ink">
                        {topRival.name}
                      </span>{" "}
                      <span className="font-mono tabular-nums text-vg-ink-muted">
                        ({topRival.wins}–{topRival.losses})
                      </span>
                    </span>
                  )}
                </div>
              )}

              <div className="px-5 py-4">
                {stats.overview.totalSessions === 0 ? (
                  <p className="text-xs text-vg-ink-muted py-6 text-center max-w-md mx-auto leading-relaxed">
                    No gameplay recorded yet for this account. Playtime and mode
                    records will appear here once they finish a solo run or party
                    match.
                  </p>
                ) : (
                  <div className="rounded-lg border border-vg-line bg-vg-surface overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-vg-rail/60 border-b border-vg-line text-vg-ink-muted font-medium">
                        <tr>
                          <th className="px-3.5 py-2">Mode</th>
                          <th className="px-3.5 py-2">Type</th>
                          <th className="px-3.5 py-2 text-right">Playtime</th>
                          <th className="px-3.5 py-2 text-right">Sessions</th>
                          <th className="px-3.5 py-2">Record</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-vg-line">
                        {activeModes.map((entry) => {
                          const meta = MODE_META[entry.mode];
                          return (
                            <tr key={entry.mode}>
                              <td className="px-3.5 py-2.5 whitespace-nowrap font-semibold text-vg-ink">
                                {meta.label}
                              </td>
                              <td className="px-3.5 py-2.5 whitespace-nowrap text-vg-ink-muted">
                                {meta.categoryLabel}
                              </td>
                              <td className="px-3.5 py-2.5 text-right font-mono font-semibold text-vg-ink tabular-nums whitespace-nowrap">
                                {formatPlaytime(entry.playtimeSec)}
                              </td>
                              <td className="px-3.5 py-2.5 text-right font-mono text-vg-ink-soft tabular-nums whitespace-nowrap">
                                {formatSessionCount(entry.mode, entry.sessions)}
                              </td>
                              <td className="px-3.5 py-2.5 font-mono text-vg-ink-soft tabular-nums whitespace-nowrap">
                                {formatModePrimaryRecord(entry)}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          ) : null}
        </div>

        <div className="px-5 py-3 border-t border-vg-line bg-vg-rail/45 flex items-center justify-between gap-2">
          <button
            type="button"
            disabled={!account || isLoading}
            onClick={() => account && onRefresh(account.id)}
            className="token-btn-surface h-8 px-3 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw
              className={cn("h-3.5 w-3.5", isLoading && "animate-spin")}
            />
            <span>Refresh</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!account}
              onClick={() => account && onMessage(account)}
              className="token-btn-surface h-8 px-3 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
              <span>Send message</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="token-btn-surface h-8 px-3 text-xs font-semibold cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
