"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { Swords, Trophy, Shield, RefreshCw, Loader2, ArrowRight, Flame, Target } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/authStore";
import { getMatchHistoryAction, revalidateMatchHistoryAction, MatchHistoryCursor } from "@/actions/game";
import { MatchHistoryCard, MatchHistoryGame } from "./_components/MatchHistoryCard";
import { MatchHistorySkeleton } from "./_components/MatchHistorySkeleton";

export default function HistoryPage() {
  const { user } = useAuthStore();
  const [games, setGames] = useState<MatchHistoryGame[]>([]);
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
      const res = await getMatchHistoryAction(undefined, 10);
      if (res.success && res.data) {
        setGames(res.data.items as MatchHistoryGame[]);
        setNextCursor(res.data.nextCursor);
        setHasMore(Boolean(res.data.nextCursor));
      } else {
        setError(res.error || "Failed to load match history");
      }
    } catch (err: any) {
      setError(err?.message || "Failed to load match history");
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
      const res = await getMatchHistoryAction(nextCursor, 10);
      if (res.success && res.data) {
        setGames((prev) => [...prev, ...(res.data!.items as MatchHistoryGame[])]);
        setNextCursor(res.data.nextCursor);
        setHasMore(Boolean(res.data.nextCursor));
      }
    } catch {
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
      { rootMargin: "250px" }
    );

    observer.observe(sentinelRef.current);
    return () => observer.disconnect();
  }, [loadMoreGames, hasMore, isLoadingMore]);

  const totalMatches = games.length;
  const wins = games.filter((g) => {
    const me = g.players.find((p) => p.userId === user?.id) || g.players[0];
    return me?.outcome === "WIN";
  }).length;
  const winRate = totalMatches > 0 ? Math.round((wins / totalMatches) * 100) : 0;

  return (
    <div className="relative min-h-full w-full bg-protocol-grid text-vg-ink flex flex-col font-body">
      <div className="relative z-10 flex-1 max-w-5xl w-full mx-auto px-4 py-8 flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b-2 border-vg-line pb-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="font-valorant text-xs font-extrabold uppercase tracking-[0.2em] text-[#FF4655] flex items-center gap-1.5">
                <Swords className="h-3.5 w-3.5" /> Career
              </span>
            </div>
            <h1 className="font-valorant text-2xl sm:text-3xl font-black tracking-wider text-vg-ink uppercase">
              Match <span className="text-[#FF4655]">History</span>
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <div className="px-3.5 py-2 rounded-xs border-2 border-vg-line bg-vg-surface flex items-center gap-2.5">
              <Flame className="h-4 w-4 text-[#FF4655]" />
              <div className="flex flex-col text-left">
                <span className="text-xs font-display font-bold uppercase tracking-wider text-vg-ink-muted">
                  Win Rate
                </span>
                <span className="font-valorant font-extrabold text-sm text-vg-ink tabular-nums">
                  {winRate}%
                </span>
              </div>
            </div>

            <div className="px-3.5 py-2 rounded-xs border-2 border-vg-line bg-vg-surface flex items-center gap-2.5">
              <Trophy className="h-4 w-4 text-vg-mint" />
              <div className="flex flex-col text-left">
                <span className="text-xs font-display font-bold uppercase tracking-wider text-vg-ink-muted">
                  Victories
                </span>
                <span className="font-valorant font-extrabold text-sm text-vg-mint tabular-nums">
                  {wins} <span className="text-xs text-vg-ink-muted font-mono">/ {totalMatches}</span>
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
              className="p-2.5 rounded-xs border-2 border-vg-line bg-vg-surface hover:border-vg-line-strong text-vg-ink transition cursor-pointer disabled:opacity-50"
              title="Refresh match history"
            >
              <RefreshCw className={cn("h-4 w-4", isLoadingInitial && "animate-spin text-[#FF4655]")} />
            </button>
          </div>
        </div>

        {isLoadingInitial ? (
          <MatchHistorySkeleton />
        ) : error ? (
          <div className="p-8 rounded-xs border-2 border-[#FF4655] bg-vg-surface text-center space-y-3">
            <Shield className="h-8 w-8 text-[#FF4655] mx-auto" />
            <h3 className="font-valorant text-lg font-extrabold text-vg-ink tracking-wider uppercase">
              Failed to Load Match History
            </h3>
            <p className="text-xs text-vg-ink-muted font-mono max-w-md mx-auto">
              {error}
            </p>
            <button
              type="button"
              onClick={() => fetchInitialGames()}
              className="px-5 py-2 rounded-xs bg-[#FF4655] text-white font-display text-xs font-bold uppercase tracking-wider hover:bg-[#e03847] transition cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : games.length === 0 ? (
          <div className="p-12 sm:p-16 rounded-xs border-2 border-vg-line bg-vg-surface text-center flex flex-col items-center justify-center">
            <div className="w-14 h-14 rounded-xs border-2 border-vg-line bg-vg-surface-alt flex items-center justify-center text-vg-ink-muted mb-4">
              <Target className="h-7 w-7" />
            </div>
            <h2 className="font-valorant text-xl sm:text-2xl font-extrabold tracking-wider text-vg-ink mb-2 uppercase">
              No Matches Played Yet
            </h2>
            <p className="text-xs text-vg-ink-muted max-w-md leading-relaxed mb-6 font-body">
              Head to the lobby and start a match to build your career history.
            </p>
            <Link
              href="/lobby"
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#FF4655] hover:bg-[#e03847] text-white font-display text-xs font-bold uppercase tracking-wider rounded-xs transition cursor-pointer"
            >
              <Swords className="h-4 w-4" />
              <span>Return to Lobby</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {games.map((game) => (
              <MatchHistoryCard
                key={game.id}
                game={game}
                currentUserId={user?.id}
              />
            ))}

            <div ref={sentinelRef} className="h-4" />

            {isLoadingMore && (
              <div className="py-6 flex items-center justify-center gap-2 text-vg-ink-muted font-mono text-xs tracking-widest uppercase">
                <Loader2 className="h-4 w-4 animate-spin text-[#FF4655]" />
                <span>Loading more matches...</span>
              </div>
            )}

            {!hasMore && games.length > 0 && (
              <div className="py-8 text-center text-vg-ink-muted font-display font-bold text-xs uppercase tracking-[0.2em]">
                All recent matches loaded
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
