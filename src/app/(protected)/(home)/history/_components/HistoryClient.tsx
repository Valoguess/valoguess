"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import Link from "next/link";
import {
  Swords,
  Shield,
  RefreshCw,
  Loader2,
  ArrowRight,
  Target,
  BarChart3,
  History,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/authStore";
import { toast } from "sonner";
import {
  getMatchHistoryAction,
  revalidateMatchHistoryAction,
  MatchHistoryCursor,
} from "@/actions/game";
import { getMyCareerStatsAction } from "@/actions/userStats";
import { MODE_META } from "@/lib/stats/modeMeta";
import { formatPlaytime, type UserCareerStats } from "@/lib/stats/userStats";
import { CareerStatsPanel } from "./CareerStatsPanel";
import { MatchHistoryCard, MatchHistoryGame } from "./MatchHistoryCard";
import { MatchHistorySkeleton } from "./MatchHistorySkeleton";

type CareerTab = "stats" | "matches";
type HistoryModeFilter = "ALL" | "GUESS_AGENT" | "THIRD_WHEEL" | "CALLOUTS";

const MODE_FILTERS: Array<{ id: HistoryModeFilter; label: string }> = [
  { id: "ALL", label: "All" },
  { id: "GUESS_AGENT", label: "Guess the Agent" },
  { id: "THIRD_WHEEL", label: "Third Wheel" },
  { id: "CALLOUTS", label: "Callouts" },
];

function formatMemberSince(iso?: string): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString(undefined, {
    month: "short",
    year: "numeric",
  });
}

interface HistoryClientProps {
  initialStats?: UserCareerStats | null;
  initialStatsError?: string | null;
  initialGames?: MatchHistoryGame[];
  initialNextCursor?: MatchHistoryCursor | null;
  initialGamesError?: string | null;
}

export function HistoryClient({
  initialStats,
  initialStatsError,
  initialGames,
  initialNextCursor,
  initialGamesError,
}: HistoryClientProps = {}) {
  const user = useAuthStore((s) => s.user);
  const hasInitialStats =
    initialStats !== undefined || initialStatsError !== undefined;
  const hasInitialGames =
    initialGames !== undefined || initialGamesError !== undefined;

  const [activeTab, setActiveTab] = useState<CareerTab>("stats");

  const [careerStats, setCareerStats] = useState<UserCareerStats | null>(
    initialStats ?? null,
  );
  const [isLoadingStats, setIsLoadingStats] = useState(!hasInitialStats);
  const [statsError, setStatsError] = useState<string | null>(
    initialStatsError ?? null,
  );

  const [games, setGames] = useState<MatchHistoryGame[]>(initialGames ?? []);
  const [modeFilter, setModeFilter] = useState<HistoryModeFilter>("ALL");
  const [nextCursor, setNextCursor] = useState<MatchHistoryCursor | null>(
    initialNextCursor ?? null,
  );
  const [hasMore, setHasMore] = useState(
    hasInitialGames ? Boolean(initialNextCursor) : true,
  );
  const [isLoadingInitial, setIsLoadingInitial] = useState(!hasInitialGames);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(initialGamesError ?? null);

  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const fetchCareerStats = useCallback(async () => {
    setIsLoadingStats(true);
    setStatsError(null);
    try {
      const res = await getMyCareerStatsAction();
      if (res.success && res.data) {
        setCareerStats(res.data);
      } else {
        setStatsError(res.error || "Failed to load career stats");
      }
    } catch (err: unknown) {
      setStatsError(
        err instanceof Error ? err.message : "Failed to load career stats",
      );
    } finally {
      setIsLoadingStats(false);
    }
  }, []);

  const fetchInitialGames = useCallback(async () => {
    setIsLoadingInitial(true);
    setError(null);
    try {
      const res = await getMatchHistoryAction(undefined, 15);
      if (res.success && res.data) {
        setGames(res.data.items as MatchHistoryGame[]);
        setNextCursor(res.data.nextCursor);
        setHasMore(Boolean(res.data.nextCursor));
      } else {
        setError(res.error || "Failed to load match history");
      }
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to load match history",
      );
    } finally {
      setIsLoadingInitial(false);
    }
  }, []);

  useEffect(() => {
    if (!hasInitialStats) {
      void fetchCareerStats();
    }
    if (!hasInitialGames) {
      void fetchInitialGames();
    }
  }, [hasInitialStats, hasInitialGames, fetchCareerStats, fetchInitialGames]);

  const loadMoreGames = useCallback(async () => {
    if (!nextCursor || isLoadingMore || !hasMore) return;
    setIsLoadingMore(true);

    try {
      const res = await getMatchHistoryAction(nextCursor, 15);
      if (res.success && res.data) {
        setGames((prev) => [
          ...prev,
          ...(res.data!.items as MatchHistoryGame[]),
        ]);
        setNextCursor(res.data.nextCursor);
        setHasMore(Boolean(res.data.nextCursor));
      } else {
        toast.error(res.error || "Failed to load more matches.");
      }
    } catch {
      toast.error("Failed to load more matches.");
    } finally {
      setIsLoadingMore(false);
    }
  }, [nextCursor, isLoadingMore, hasMore]);

  useEffect(() => {
    if (
      activeTab !== "matches" ||
      !sentinelRef.current ||
      !hasMore ||
      isLoadingMore
    ) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          void loadMoreGames();
        }
      },
      { rootMargin: "250px" },
    );

    observer.observe(sentinelRef.current);
    return () => observer.disconnect();
  }, [activeTab, loadMoreGames, hasMore, isLoadingMore]);

  const filteredGames = useMemo(() => {
    if (modeFilter === "ALL") return games;
    return games.filter((g) => g.mode === modeFilter);
  }, [games, modeFilter]);

  const isRefreshing = isLoadingStats || isLoadingInitial;
  const overview = careerStats?.overview;
  const favoriteMeta = careerStats?.highlights.favoriteMode
    ? MODE_META[careerStats.highlights.favoriteMode]
    : null;
  const memberSince = formatMemberSince(careerStats?.memberSince);
  const soloSessionCount =
    (overview?.endlessRuns ?? 0) + (overview?.dailyAttempts ?? 0);

  return (
    <div className="relative min-h-full w-full bg-tabletop text-vg-ink flex flex-col font-body">
      <div className="relative z-10 flex-1 max-w-4xl w-full mx-auto px-4 py-6 sm:py-8 flex flex-col gap-5">
        <div className="board-tray overflow-hidden">
          <div className="p-5 sm:p-6 flex flex-col gap-4">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0 space-y-1">
                <h1 className="font-display text-2xl sm:text-3xl font-black tracking-tight text-vg-ink">
                  Career
                </h1>
                <p className="text-xs sm:text-sm text-vg-ink-muted">
                  {careerStats?.isAnonymous
                    ? "Guest session · Sign in to keep your stats across devices"
                    : memberSince
                      ? `Playing since ${memberSince}`
                      : "Playtime, personal bests, and match history"}
                </p>
              </div>

              <button
                type="button"
                onClick={async () => {
                  await revalidateMatchHistoryAction();
                  await Promise.all([fetchCareerStats(), fetchInitialGames()]);
                }}
                disabled={isRefreshing}
                aria-label="Refresh career stats"
                className="token-btn-surface p-2.5 text-vg-ink transition hover:brightness-105 active:translate-y-0.5 cursor-pointer disabled:opacity-50 shrink-0"
                title="Refresh career stats"
              >
                <RefreshCw
                  className={cn(
                    "h-4 w-4",
                    isRefreshing && "animate-spin text-vg-accent",
                  )}
                />
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1 p-1 rounded-xl bg-vg-well border border-vg-line w-fit">
                <button
                  type="button"
                  onClick={() => setActiveTab("stats")}
                  aria-pressed={activeTab === "stats"}
                  className={cn(
                    "px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer inline-flex items-center gap-1.5",
                    activeTab === "stats"
                      ? "bg-vg-surface border border-vg-line-strong text-vg-ink shadow-xs"
                      : "border border-transparent text-vg-ink-muted hover:text-vg-ink",
                  )}
                >
                  <BarChart3 className="h-3.5 w-3.5" />
                  <span>Stats</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("matches")}
                  aria-pressed={activeTab === "matches"}
                  className={cn(
                    "px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer inline-flex items-center gap-1.5",
                    activeTab === "matches"
                      ? "bg-vg-surface border border-vg-line-strong text-vg-ink shadow-xs"
                      : "border border-transparent text-vg-ink-muted hover:text-vg-ink",
                  )}
                >
                  <History className="h-3.5 w-3.5" />
                  <span>Match History</span>
                  {overview && overview.multiplayerMatches > 0 && (
                    <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-vg-well text-vg-ink-soft tabular-nums">
                      {overview.multiplayerMatches}
                    </span>
                  )}
                </button>
              </div>
            </div>
          </div>

          <div className="border-t border-vg-line grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 divide-x divide-vg-line bg-vg-rail/45">
            <div className="px-4 py-3.5 space-y-0.5">
              <div className="text-[11px] font-medium text-vg-ink-muted">
                Total playtime
              </div>
              <div className="font-mono text-lg sm:text-xl font-bold text-vg-ink tabular-nums leading-tight">
                {isLoadingStats
                  ? "—"
                  : formatPlaytime(overview?.totalPlaytimeSec ?? 0)}
              </div>
              <div className="font-mono text-[11px] text-vg-ink-muted tabular-nums truncate">
                {isLoadingStats
                  ? " "
                  : `Solo ${formatPlaytime(overview?.soloPlaytimeSec ?? 0)} · Party ${formatPlaytime(overview?.multiplayerPlaytimeSec ?? 0)}`}
              </div>
            </div>

            <div className="px-4 py-3.5 space-y-0.5">
              <div className="text-[11px] font-medium text-vg-ink-muted">
                Total sessions
              </div>
              <div className="font-mono text-lg sm:text-xl font-bold text-vg-ink tabular-nums leading-tight">
                {isLoadingStats ? "—" : (overview?.totalSessions ?? 0)}
              </div>
              <div className="font-mono text-[11px] text-vg-ink-muted tabular-nums truncate">
                {isLoadingStats
                  ? " "
                  : `${soloSessionCount} solo · ${overview?.multiplayerMatches ?? 0} party`}
              </div>
            </div>

            <div className="px-4 py-3.5 space-y-0.5">
              <div className="text-[11px] font-medium text-vg-ink-muted">
                Favorite mode
              </div>
              <div className="text-base sm:text-lg font-bold text-vg-ink leading-tight truncate">
                {isLoadingStats ? "—" : (favoriteMeta?.label ?? "—")}
              </div>
              <div className="text-[11px] text-vg-ink-muted truncate">
                {favoriteMeta ? favoriteMeta.categoryLabel : "Play to unlock"}
              </div>
            </div>

            <div className="px-4 py-3.5 space-y-0.5">
              <div className="text-[11px] font-medium text-vg-ink-muted">
                {overview && overview.multiplayerMatches > 0
                  ? "Party win rate"
                  : "Daily streak"}
              </div>
              <div className="font-mono text-lg sm:text-xl font-bold text-vg-mint tabular-nums leading-tight">
                {isLoadingStats
                  ? "—"
                  : overview && overview.multiplayerMatches > 0
                    ? `${overview.multiplayerWinRatePct}%`
                    : `${overview?.activeDailyStreak ?? 0}d`}
              </div>
              <div className="font-mono text-[11px] text-vg-ink-muted tabular-nums truncate">
                {isLoadingStats
                  ? " "
                  : overview && overview.multiplayerMatches > 0
                    ? `${overview.multiplayerWins} / ${overview.multiplayerMatches} won${
                        overview.activeDailyStreak > 0
                          ? ` · ${overview.activeDailyStreak}d streak`
                          : ""
                      }`
                    : `${overview?.dailyWins ?? 0} daily wins`}
              </div>
            </div>
          </div>
        </div>

        {activeTab === "stats" ? (
          <CareerStatsPanel
            stats={careerStats}
            isLoading={isLoadingStats}
            error={statsError}
            onRetry={() => void fetchCareerStats()}
          />
        ) : (
          <div className="space-y-4">
            <div className="flex items-center gap-1 p-1 rounded-xl bg-vg-well border border-vg-line w-fit max-w-full overflow-x-auto">
              {MODE_FILTERS.map((filter) => (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => setModeFilter(filter.id)}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer whitespace-nowrap",
                    modeFilter === filter.id
                      ? "bg-vg-surface border border-vg-line-strong text-vg-ink shadow-xs"
                      : "border border-transparent text-vg-ink-muted hover:text-vg-ink",
                  )}
                >
                  {filter.label}
                </button>
              ))}
            </div>

            {isLoadingInitial ? (
              <MatchHistorySkeleton />
            ) : error ? (
              <div className="board-tray p-8 text-center space-y-3 border-vg-accent/50">
                <Shield className="h-8 w-8 text-vg-accent mx-auto" />
                <h3 className="font-display text-lg font-extrabold text-vg-ink tracking-tight">
                  Failed to Load Match History
                </h3>
                <p className="text-xs text-vg-ink-muted max-w-md mx-auto">
                  {error}
                </p>
                <button
                  type="button"
                  onClick={() => void fetchInitialGames()}
                  className="token-btn-red px-5 py-2 font-display text-xs font-extrabold uppercase tracking-wider transition hover:brightness-105 active:translate-y-0.5 cursor-pointer"
                >
                  Retry
                </button>
              </div>
            ) : filteredGames.length === 0 ? (
              <div className="board-tray p-12 sm:p-16 text-center flex flex-col items-center justify-center">
                <div className="tile-well w-14 h-14 border border-vg-line flex items-center justify-center text-vg-ink-muted mb-4">
                  <Target className="h-7 w-7" />
                </div>
                <h2 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-vg-ink mb-2">
                  {games.length === 0
                    ? "No Party Matches Yet"
                    : "No Matches in This Mode"}
                </h2>
                <p className="text-sm text-vg-ink-muted max-w-md leading-relaxed mb-6 font-body">
                  {games.length === 0
                    ? "Head to the lobby and start a match with friends to build your match history."
                    : "Try switching the filter or play a match in this mode."}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  {games.length > 0 && hasMore && (
                    <button
                      type="button"
                      onClick={() => void loadMoreGames()}
                      disabled={isLoadingMore}
                      className="token-btn-surface inline-flex items-center gap-2 px-5 py-2.5 font-display text-xs font-extrabold uppercase tracking-wider transition hover:brightness-105 active:translate-y-0.5 cursor-pointer disabled:opacity-50"
                    >
                      {isLoadingMore ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin text-vg-accent" />
                          <span>Loading...</span>
                        </>
                      ) : (
                        <span>Load more matches</span>
                      )}
                    </button>
                  )}
                  <Link
                    href="/lobby"
                    className="token-btn-red inline-flex items-center gap-2 px-6 py-2.5 font-display text-xs font-extrabold uppercase tracking-wider transition hover:brightness-105 active:translate-y-0.5 cursor-pointer"
                  >
                    <Swords className="h-4 w-4" />
                    <span>Return to Lobby</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
                {games.length > 0 && hasMore && (
                  <div ref={sentinelRef} className="h-4 w-full" />
                )}
              </div>
            ) : (
              <div className="space-y-2.5">
                {filteredGames.map((game) => (
                  <MatchHistoryCard
                    key={game.id}
                    game={game}
                    currentUserId={user?.id}
                  />
                ))}

                <div ref={sentinelRef} className="h-4" />

                {isLoadingMore && (
                  <div className="py-6 flex items-center justify-center gap-2 text-vg-ink-muted font-display text-xs font-bold tracking-wider uppercase">
                    <Loader2 className="h-4 w-4 animate-spin text-vg-accent" />
                    <span>Loading more matches...</span>
                  </div>
                )}

                {!hasMore && filteredGames.length > 0 && (
                  <div className="py-6 text-center text-vg-ink-muted font-display font-bold text-xs uppercase tracking-widest">
                    All recent matches loaded
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
