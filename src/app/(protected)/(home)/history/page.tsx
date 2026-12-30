"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import Link from "next/link";
import {
  Swords,
  Trophy,
  Shield,
  RefreshCw,
  Loader2,
  ArrowRight,
  Flame,
  Target,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/authStore";
import { toast } from "sonner";
import {
  getMatchHistoryAction,
  revalidateMatchHistoryAction,
  MatchHistoryCursor,
} from "@/actions/game";
import {
  MatchHistoryCard,
  MatchHistoryGame,
} from "./_components/MatchHistoryCard";
import { MatchHistorySkeleton } from "./_components/MatchHistorySkeleton";

type HistoryModeFilter = "ALL" | "GUESS_AGENT" | "THIRD_WHEEL" | "CALLOUTS";

const MODE_FILTERS: Array<{ id: HistoryModeFilter; label: string }> = [
  { id: "ALL", label: "All" },
  { id: "GUESS_AGENT", label: "Guess the Agent" },
  { id: "THIRD_WHEEL", label: "Third Wheel" },
  { id: "CALLOUTS", label: "Callouts" },
];

export default function HistoryPage() {
  const user = useAuthStore((s) => s.user);
  const [games, setGames] = useState<MatchHistoryGame[]>([]);
  const [modeFilter, setModeFilter] = useState<HistoryModeFilter>("ALL");
  const [nextCursor, setNextCursor] = useState<MatchHistoryCursor | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [isLoadingInitial, setIsLoadingInitial] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sentinelRef = useRef<HTMLDivElement | null>(null);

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
    fetchInitialGames();
  }, [fetchInitialGames]);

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
    if (!sentinelRef.current || !hasMore || isLoadingMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          loadMoreGames();
        }
      },
      { rootMargin: "250px" },
    );

    observer.observe(sentinelRef.current);
    return () => observer.disconnect();
  }, [loadMoreGames, hasMore, isLoadingMore]);

  const filteredGames = useMemo(() => {
    if (modeFilter === "ALL") return games;
    return games.filter((g) => g.mode === modeFilter);
  }, [games, modeFilter]);

  const totalMatches = filteredGames.length;
  const wins = filteredGames.filter((g) => {
    const me = g.players.find((p) => p.userId === user?.id) || g.players[0];
    return me?.outcome === "WIN";
  }).length;
  const winRate =
    totalMatches > 0 ? Math.round((wins / totalMatches) * 100) : 0;

  return (
    <div className="relative min-h-full w-full bg-tabletop text-vg-ink flex flex-col font-body">
      <div className="relative z-10 flex-1 max-w-4xl w-full mx-auto px-4 py-6 sm:py-8 flex flex-col gap-5">
        <div className="board-tray p-5 sm:p-6 flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h1 className="font-display text-2xl sm:text-3xl font-black tracking-tight text-vg-ink">
              Match <span className="text-vg-accent">History</span>
            </h1>

            <div className="flex items-center gap-2.5">
              <div className="tile-well px-3.5 py-2 border border-vg-line flex items-center gap-2.5">
                <Flame className="h-4 w-4 text-vg-accent shrink-0" />
                <div className="flex flex-col text-left">
                  <span className="text-[10px] font-display font-bold uppercase tracking-wider text-vg-ink-muted leading-tight">
                    Win Rate
                  </span>
                  <span className="font-mono font-bold text-sm text-vg-ink tabular-nums leading-tight">
                    {winRate}%
                  </span>
                </div>
              </div>

              <div className="tile-well px-3.5 py-2 border border-vg-line flex items-center gap-2.5">
                <Trophy className="h-4 w-4 text-vg-mint shrink-0" />
                <div className="flex flex-col text-left">
                  <span className="text-[10px] font-display font-bold uppercase tracking-wider text-vg-ink-muted leading-tight">
                    Victories
                  </span>
                  <span className="font-mono font-bold text-sm text-vg-mint tabular-nums leading-tight">
                    {wins}{" "}
                    <span className="text-xs text-vg-ink-muted">
                      / {totalMatches}
                    </span>
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={async () => {
                  await revalidateMatchHistoryAction();
                  fetchInitialGames();
                }}
                disabled={isLoadingInitial}
                aria-label="Refresh match history"
                className="token-btn-surface p-2.5 text-vg-ink transition hover:brightness-105 active:translate-y-0.5 cursor-pointer disabled:opacity-50"
                title="Refresh match history"
              >
                <RefreshCw
                  className={cn(
                    "h-4 w-4",
                    isLoadingInitial && "animate-spin text-vg-accent",
                  )}
                />
              </button>
            </div>
          </div>

          <div className="flex items-center gap-1 p-1 rounded-xl bg-vg-well border border-vg-line w-fit max-w-full overflow-x-auto">
            {MODE_FILTERS.map((filter) => (
              <button
                key={filter.id}
                type="button"
                onClick={() => setModeFilter(filter.id)}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-xs font-display font-bold transition cursor-pointer whitespace-nowrap",
                  modeFilter === filter.id
                    ? "bg-vg-surface border border-vg-line-strong text-vg-ink shadow-xs"
                    : "border border-transparent text-vg-ink-muted hover:text-vg-ink",
                )}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>

        {isLoadingInitial ? (
          <MatchHistorySkeleton />
        ) : error ? (
          <div className="board-tray p-8 text-center space-y-3 border-vg-accent/50">
            <Shield className="h-8 w-8 text-vg-accent mx-auto" />
            <h3 className="font-display text-lg font-extrabold text-vg-ink tracking-tight">
              Failed to Load Match History
            </h3>
            <p className="text-xs text-vg-ink-muted max-w-md mx-auto">{error}</p>
            <button
              type="button"
              onClick={() => fetchInitialGames()}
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
                ? "No Matches Played Yet"
                : "No Matches in This Mode"}
            </h2>
            <p className="text-sm text-vg-ink-muted max-w-md leading-relaxed mb-6 font-body">
              {games.length === 0
                ? "Head to the lobby and start a match to build your career history."
                : "Try switching the filter or play a match in this mode."}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {games.length > 0 && hasMore && (
                <button
                  type="button"
                  onClick={() => loadMoreGames()}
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
    </div>
  );
}
