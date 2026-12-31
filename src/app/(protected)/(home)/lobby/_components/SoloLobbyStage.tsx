"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Clock,
  Flame,
  Loader2,
  Play,
  RotateCcw,
  Trophy,
  UserPlus,
} from "lucide-react";
import {
  getDailyLeaderboardAction,
  getDailySoloHubAction,
} from "@/actions/soloDaily";
import type {
  SoloAttemptStatus,
  SoloDailyHub,
  SoloLeaderboardEntry,
  SoloMode,
} from "@/lib/solo/types";
import { useAuthStore } from "@/store/authStore";
import { getPlayerBanner } from "@/consts";
import { cn } from "@/lib/utils";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { PlayerPodiumCard } from "./PlayerPodiumCard";
import { CountdownText } from "../../daily/_components/CountdownText";
import { SoloRankBadge } from "../../daily/_components/SoloRankBadge";

interface SoloLobbyStageProps {
  savedUsername: string;
}

function getStatusPill(mode: SoloMode, status: SoloAttemptStatus) {
  if (status === "WON") {
    return {
      label: mode === "DAILY_CASEFILE" ? "Solved" : "Cleared",
      className: "bg-[#147555] text-[#FAF7F0]",
    };
  }
  if (status === "LOST") {
    return {
      label: mode === "DAILY_CASEFILE" ? "Missed" : "Out of hearts",
      className: "bg-vg-accent text-[#FAF7F0]",
    };
  }
  return {
    label: "Ready",
    className: "bg-vg-surface border border-vg-line text-vg-ink-soft",
  };
}

export function SoloLobbyStage({ savedUsername }: SoloLobbyStageProps) {
  const { user } = useAuthStore();
  const [hub, setHub] = useState<SoloDailyHub | null>(null);
  const [isLoadingHub, setIsLoadingHub] = useState(true);
  const [hubError, setHubError] = useState<string | null>(null);
  const [selectedSoloMode, setSelectedSoloMode] =
    useState<SoloMode>("DAILY_CASEFILE");

  const [isRanksOpen, setIsRanksOpen] = useState(false);
  const [lbMode, setLbMode] = useState<SoloMode>("DAILY_CASEFILE");
  const [leaderboard, setLeaderboard] = useState<SoloLeaderboardEntry[]>([]);
  const [isLoadingLb, setIsLoadingLb] = useState(false);
  const [lbError, setLbError] = useState<string | null>(null);

  const loadHub = useCallback(async () => {
    setIsLoadingHub(true);
    setHubError(null);
    const res = await getDailySoloHubAction();
    if (!res.success || !res.data) {
      setHubError(res.error || "Could not load today's solo modes.");
      setIsLoadingHub(false);
      return;
    }
    setHub(res.data);
    if (
      res.data.casefile.status !== "IN_PROGRESS" &&
      res.data.imposter.status === "IN_PROGRESS"
    ) {
      setSelectedSoloMode("DAILY_IMPOSTER");
    }
    setIsLoadingHub(false);
  }, []);

  const loadLeaderboard = useCallback(async (mode: SoloMode) => {
    setIsLoadingLb(true);
    setLbError(null);
    const res = await getDailyLeaderboardAction(mode);
    if (!res.success || !res.entries) {
      setLbError(res.error || "Could not load today's rankings.");
      setIsLoadingLb(false);
      return;
    }
    setLeaderboard(res.entries.slice(0, 10));
    setIsLoadingLb(false);
  }, []);

  useEffect(() => {
    void loadHub();
  }, [loadHub]);

  useEffect(() => {
    if (!isRanksOpen) return;
    void loadLeaderboard(lbMode);
  }, [isRanksOpen, lbMode, loadLeaderboard]);

  const myBanner = getPlayerBanner(user?.banner);
  const myName = user?.name || savedUsername || "AGENT";
  const myTagline = user?.tagline?.trim() || undefined;

  const selectedSummary =
    hub === null
      ? null
      : selectedSoloMode === "DAILY_CASEFILE"
        ? hub.casefile
        : hub.imposter;

  const selectedFinished =
    selectedSummary !== null && selectedSummary.status !== "IN_PROGRESS";

  const playHref =
    selectedSoloMode === "DAILY_CASEFILE"
      ? "/daily/casefile"
      : "/daily/imposter";

  const playLabel = selectedFinished
    ? "View Result"
    : selectedSoloMode === "DAILY_CASEFILE"
      ? "Play Casefile"
      : "Play Imposter";

  return (
    <>
      <div className="relative z-10 flex-1 flex flex-col lg:justify-between items-center w-full lg:min-h-0 px-3 sm:px-6 lg:px-8 py-2 sm:py-3 pb-6 lg:pb-3 gap-3 lg:overflow-y-auto">
        <div className="w-full lg:flex-1 flex items-center justify-center min-w-0 lg:min-h-0 lg:my-auto py-2">
          <div className="w-full flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-7 max-w-3xl px-0 sm:px-2">
            <PlayerPodiumCard
              isMe
              isHost={false}
              name={myName}
              role="PLAYER"
              subtitle="Solo Table"
              tagline={myTagline}
              bannerPath={myBanner.largePath}
              bannerWidePath={myBanner.widePath}
              bannerCardPath={myBanner.cardPath}
              avatarUrl={user?.image}
            />

            <div className="w-full max-w-md sm:w-[340px] sm:flex-none sm:h-[min(450px,calc(100dvh-285px))] sm:min-h-[340px] board-tray p-4 sm:p-5 flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-vg-line shrink-0">
                <h2 className="font-display text-sm font-black tracking-tight text-vg-ink">
                  Solo Modes
                </h2>

                {hub && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-vg-well border border-vg-line text-[11px] font-semibold text-vg-ink-muted shrink-0">
                    <Clock className="h-3 w-3 text-vg-brass" />
                    <CountdownText
                      targetIso={hub.nextResetAt}
                      className="text-vg-ink font-bold"
                    />
                  </span>
                )}
              </div>

              {isLoadingHub ? (
                <div className="flex-1 flex flex-col justify-center gap-2.5">
                  <div className="h-28 rounded-xl bg-vg-well border border-vg-line animate-pulse" />
                  <div className="h-28 rounded-xl bg-vg-well border border-vg-line animate-pulse" />
                </div>
              ) : hubError || !hub ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center gap-3 px-2">
                  <p className="text-xs text-vg-ink-muted">
                    {hubError || "Could not load today's puzzles."}
                  </p>
                  <button
                    type="button"
                    onClick={() => void loadHub()}
                    className="token-btn-surface px-3 py-1.5 text-xs font-display font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Retry</span>
                  </button>
                </div>
              ) : (
                <div className="flex-1 flex flex-col justify-center gap-2.5">
                  {(
                    [
                      {
                        mode: "DAILY_CASEFILE" as const,
                        title: "Daily Casefile",
                        rule: "4 yes/no clues · 1 final guess",
                        summary: hub.casefile,
                        rateLabel: "solved",
                      },
                      {
                        mode: "DAILY_IMPOSTER" as const,
                        title: "Daily Imposter",
                        rule: "5 rounds · 2 hearts · odd one out",
                        summary: hub.imposter,
                        rateLabel: "cleared",
                      },
                    ] as const
                  ).map((item) => {
                    const active = selectedSoloMode === item.mode;
                    const pill = getStatusPill(item.mode, item.summary.status);
                    const finished = item.summary.status !== "IN_PROGRESS";

                    return (
                      <button
                        key={item.mode}
                        type="button"
                        onClick={() => setSelectedSoloMode(item.mode)}
                        aria-pressed={active}
                        className={cn(
                          "w-full text-left rounded-xl border p-3.5 flex flex-col gap-2 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vg-accent",
                          active
                            ? "border-vg-accent bg-vg-surface-alt ring-1 ring-vg-accent/40 shadow-[0_2px_0_var(--vg-edge)]"
                            : "border-vg-line bg-vg-well/50 hover:border-vg-line-strong hover:bg-vg-surface-alt/50",
                        )}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-1.5 flex-wrap min-w-0">
                            <span className="font-display text-sm font-black tracking-tight text-vg-ink">
                              {item.title}
                            </span>
                            <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-vg-canvas border border-vg-line text-vg-ink-muted tabular-nums">
                              #{item.summary.puzzleNumber}
                            </span>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <span
                              className={cn(
                                "px-2 py-0.5 rounded-full text-[10px] font-display font-extrabold whitespace-nowrap",
                                pill.className,
                              )}
                            >
                              {pill.label}
                            </span>
                            {finished && (
                              <SoloRankBadge
                                tier={item.summary.rankTier}
                                className="px-2 py-0.5 text-[10px]"
                              />
                            )}
                          </div>
                        </div>

                        <p className="text-xs text-vg-ink-soft leading-snug">
                          {item.rule}
                        </p>

                        <div className="flex items-center justify-between gap-2 text-[11px] text-vg-ink-muted pt-1 border-t border-vg-line/70">
                          <span className="inline-flex items-center gap-1 font-semibold text-vg-ink-soft">
                            <Flame
                              className={cn(
                                "h-3 w-3 shrink-0",
                                item.mode === "DAILY_CASEFILE"
                                  ? "text-vg-accent"
                                  : "text-vg-brass",
                              )}
                            />
                            <span className="font-mono tabular-nums">
                              {item.summary.streak.currentStreak}d
                            </span>
                            <span>streak</span>
                          </span>
                          <span className="font-mono tabular-nums">
                            {item.summary.community.solveRatePct}%{" "}
                            {item.rateLabel}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="pt-2.5 border-t border-vg-line text-center shrink-0">
                {hub?.isAnonymous ? (
                  <Link
                    href="/register"
                    className="inline-flex items-center justify-center gap-1.5 text-[11px] font-semibold text-vg-ink-muted hover:text-vg-ink transition"
                  >
                    <UserPlus className="h-3 w-3 text-vg-mint shrink-0" />
                    <span>Guest mode · Create account to save streaks</span>
                  </Link>
                ) : (
                  <span className="text-[11px] font-medium text-vg-ink-muted">
                    New puzzles daily at 00:00 UTC
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 w-full max-w-md shrink-0 pb-2 sm:pb-4 flex items-center justify-center gap-2.5">
          <Link
            href={playHref}
            className="flex-1 h-12 token-btn-red hover:bg-vg-accent-hover font-display text-base font-extrabold tracking-tight inline-flex items-center justify-center gap-2.5 rounded-xl transition active:translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vg-accent"
          >
            <Play className="h-4 w-4 fill-current" />
            <span>{playLabel}</span>
          </Link>

          <button
            type="button"
            onClick={() => {
              setLbMode(selectedSoloMode);
              setIsRanksOpen(true);
            }}
            className="h-12 px-4 token-btn-surface hover:bg-vg-surface font-display text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0 active:translate-y-0.5"
          >
            <Trophy className="h-4 w-4 text-vg-brass" />
            <span>Ranks</span>
          </button>
        </div>
      </div>

      <Dialog open={isRanksOpen} onOpenChange={setIsRanksOpen}>
        <DialogContent className="board-tray text-vg-ink sm:max-w-md w-[calc(100vw-2rem)] p-5 shadow-2xl">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-vg-line pr-6">
            <DialogTitle className="font-display text-base font-black tracking-tight text-vg-ink inline-flex items-center gap-2">
              <Trophy className="h-4 w-4 text-vg-brass" />
              <span>Today&apos;s Ranks</span>
            </DialogTitle>

            <div className="inline-flex p-0.5 rounded-lg bg-vg-well border border-vg-line gap-0.5">
              <button
                type="button"
                onClick={() => setLbMode("DAILY_CASEFILE")}
                aria-pressed={lbMode === "DAILY_CASEFILE"}
                className={cn(
                  "px-2.5 py-1 rounded-md text-[11px] font-display font-bold transition cursor-pointer",
                  lbMode === "DAILY_CASEFILE"
                    ? "bg-vg-ink text-vg-canvas"
                    : "text-vg-ink-muted hover:text-vg-ink",
                )}
              >
                Casefile
              </button>
              <button
                type="button"
                onClick={() => setLbMode("DAILY_IMPOSTER")}
                aria-pressed={lbMode === "DAILY_IMPOSTER"}
                className={cn(
                  "px-2.5 py-1 rounded-md text-[11px] font-display font-bold transition cursor-pointer",
                  lbMode === "DAILY_IMPOSTER"
                    ? "bg-vg-ink text-vg-canvas"
                    : "text-vg-ink-muted hover:text-vg-ink",
                )}
              >
                Imposter
              </button>
            </div>
          </div>

          {isLoadingLb ? (
            <div className="py-8 flex items-center justify-center gap-2 text-xs font-medium text-vg-ink-muted">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Loading rankings…</span>
            </div>
          ) : lbError ? (
            <div className="py-6 flex flex-col items-center text-center gap-2">
              <p className="text-xs text-vg-ink-muted">{lbError}</p>
              <button
                type="button"
                onClick={() => void loadLeaderboard(lbMode)}
                className="token-btn-surface px-3 py-1 text-xs font-display font-bold cursor-pointer"
              >
                Retry
              </button>
            </div>
          ) : leaderboard.length === 0 ? (
            <p className="py-8 text-center text-xs sm:text-sm text-vg-ink-muted">
              No ranked runs yet today. Finish a puzzle signed in to claim #1.
            </p>
          ) : (
            <div className="divide-y divide-vg-line max-h-[340px] overflow-y-auto mt-1">
              {leaderboard.map((entry, index) => {
                const rank = index + 1;
                const initial = (entry.name || "?").trim().charAt(0).toUpperCase();
                const attemptUnit =
                  lbMode === "DAILY_CASEFILE"
                    ? entry.attemptsUsed === 1
                      ? "clue"
                      : "clues"
                    : entry.attemptsUsed === 1
                      ? "pick"
                      : "picks";

                return (
                  <div
                    key={`${lbMode}-${entry.userId}`}
                    className="py-2.5 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={cn(
                          "w-6 font-mono text-xs font-black tabular-nums shrink-0",
                          rank === 1
                            ? "text-vg-brass"
                            : rank === 2
                              ? "text-vg-ink-soft"
                              : rank === 3
                                ? "text-vg-accent"
                                : "text-vg-ink-muted",
                        )}
                      >
                        #{rank}
                      </span>

                      <div className="h-8 w-8 rounded-full overflow-hidden bg-vg-well border border-vg-line flex items-center justify-center shrink-0">
                        {entry.image ? (
                          <img
                            src={entry.image}
                            alt={entry.name}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <span className="font-display text-xs font-black text-vg-ink-muted">
                            {initial}
                          </span>
                        )}
                      </div>

                      <div className="min-w-0">
                        <p className="font-display text-sm font-bold text-vg-ink truncate">
                          {entry.name}
                        </p>
                        <p className="text-[11px] text-vg-ink-muted truncate">
                          {entry.attemptsUsed} {attemptUnit} ·{" "}
                          {entry.status === "WON" ? "Solved" : "Missed"}
                        </p>
                      </div>
                    </div>

                    <span className="font-mono text-xs font-black text-vg-ink tabular-nums shrink-0">
                      {entry.score} pts
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
