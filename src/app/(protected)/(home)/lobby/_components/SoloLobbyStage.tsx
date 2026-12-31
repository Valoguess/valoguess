"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Clock,
  Flame,
  Play,
  RotateCcw,
  Trophy,
  UserPlus,
} from "lucide-react";
import { getDailySoloHubAction } from "@/actions/soloDaily";
import type {
  SoloAttemptStatus,
  SoloDailyHub,
  SoloMode,
  SoloRankTier,
} from "@/lib/solo/types";
import { useAuthStore } from "@/store/authStore";
import { getPlayerBanner } from "@/consts";
import { cn } from "@/lib/utils";
import { PlayerPodiumCard } from "./PlayerPodiumCard";
import { CountdownText } from "../../daily/_components/CountdownText";

interface SoloLobbyStageProps {
  savedUsername: string;
}

const RANK_LABEL: Record<SoloRankTier, string> = {
  RADIANT: "Radiant",
  IMMORTAL: "Immortal",
  DIAMOND: "Diamond",
  GOLD: "Gold",
  UNRANKED: "",
};

function getCombinedStatusPill(
  mode: SoloMode,
  status: SoloAttemptStatus,
  rankTier: SoloRankTier,
) {
  if (status === "WON") {
    const base = mode === "DAILY_CASEFILE" ? "Solved" : "Cleared";
    const rank = RANK_LABEL[rankTier];
    return {
      label: rank ? `${base} · ${rank}` : base,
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

  useEffect(() => {
    void loadHub();
  }, [loadHub]);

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

  const ranksHref =
    selectedSoloMode === "DAILY_IMPOSTER"
      ? "/leaderboard?tab=daily&mode=imposter"
      : "/leaderboard?tab=daily&mode=casefile";

  return (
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

          <div className="w-full max-w-md sm:w-[330px] sm:flex-none sm:h-[min(450px,calc(100dvh-285px))] sm:min-h-[340px] board-tray p-4 sm:p-5 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-vg-line shrink-0">
              <div className="flex items-center gap-2">
                <h2 className="font-display text-sm font-black tracking-tight text-vg-ink">
                  Solo
                </h2>
                <span className="px-1.5 py-0.5 rounded bg-vg-mint-bg text-vg-mint border border-vg-mint/35 font-mono text-[9px] font-black uppercase tracking-wider">
                  Daily
                </span>
              </div>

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
              <div className="flex-1 flex flex-col justify-center gap-3">
                <div className="h-24 rounded-xl bg-vg-well border border-vg-line animate-pulse" />
                <div className="h-24 rounded-xl bg-vg-well border border-vg-line animate-pulse" />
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
              <div className="flex-1 flex flex-col justify-center gap-3">
                {(
                  [
                    {
                      mode: "DAILY_CASEFILE" as const,
                      title: "Casefile",
                      rule: "4 clues · 1 guess",
                      summary: hub.casefile,
                    },
                    {
                      mode: "DAILY_IMPOSTER" as const,
                      title: "Imposter",
                      rule: "5 rounds · 2 hearts",
                      summary: hub.imposter,
                    },
                  ] as const
                ).map((item) => {
                  const active = selectedSoloMode === item.mode;
                  const pill = getCombinedStatusPill(
                    item.mode,
                    item.summary.status,
                    item.summary.rankTier,
                  );
                  const streak = item.summary.streak.currentStreak;

                  return (
                    <button
                      key={item.mode}
                      type="button"
                      onClick={() => setSelectedSoloMode(item.mode)}
                      aria-pressed={active}
                      className={cn(
                        "w-full text-left rounded-xl border p-4 flex flex-col gap-1.5 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vg-accent",
                        active
                          ? "border-vg-accent bg-vg-surface-alt ring-1 ring-vg-accent/40 shadow-[0_2px_0_var(--vg-edge)]"
                          : "border-vg-line bg-vg-well/50 hover:border-vg-line-strong hover:bg-vg-surface-alt/50",
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-base font-black tracking-tight text-vg-ink">
                          {item.title}
                        </span>
                        <span
                          className={cn(
                            "px-2 py-0.5 rounded-full text-[10px] font-display font-extrabold whitespace-nowrap shrink-0",
                            pill.className,
                          )}
                        >
                          {pill.label}
                        </span>
                      </div>

                      <p className="text-xs text-vg-ink-soft font-medium">
                        {item.rule}
                      </p>

                      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-vg-ink-muted pt-1">
                        {streak > 0 ? (
                          <>
                            <Flame
                              className={cn(
                                "h-3 w-3 shrink-0",
                                item.mode === "DAILY_CASEFILE"
                                  ? "text-vg-accent"
                                  : "text-vg-brass",
                              )}
                            />
                            <span className="font-mono text-vg-ink-soft tabular-nums">
                              {streak}d streak
                            </span>
                          </>
                        ) : (
                          <span>New today</span>
                        )}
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
                  Resets daily at 00:00 UTC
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

        <Link
          href={ranksHref}
          className="h-12 px-4 token-btn-surface hover:bg-vg-surface font-display text-xs font-bold inline-flex items-center gap-1.5 shrink-0 active:translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vg-accent"
        >
          <Trophy className="h-4 w-4 text-vg-brass" />
          <span>Ranks</span>
        </Link>
      </div>
    </div>
  );
}
