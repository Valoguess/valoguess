"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Clock,
  Flame,
  Infinity as InfinityIcon,
  Play,
  RotateCcw,
  Trophy,
  UserPlus,
} from "lucide-react";
import { getDailySoloHubAction } from "@/actions/soloDaily";
import { getEndlessPersonalBestAction } from "@/actions/soloEndless";
import type {
  EndlessPersonalBest,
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

type SelectableSoloMode = SoloMode | "IMPOSTER_ENDLESS";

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
  const [endlessPb, setEndlessPb] = useState<EndlessPersonalBest>({
    bestScore: 0,
    bestRounds: 0,
    bestCombo: 0,
    totalRuns: 0,
  });
  const [isLoadingHub, setIsLoadingHub] = useState(true);
  const [hubError, setHubError] = useState<string | null>(null);
  const [selectedSoloMode, setSelectedSoloMode] =
    useState<SelectableSoloMode>("DAILY_CASEFILE");

  const loadHub = useCallback(async () => {
    setIsLoadingHub(true);
    setHubError(null);
    const [hubRes, pbRes] = await Promise.all([
      getDailySoloHubAction(),
      getEndlessPersonalBestAction(),
    ]);
    if (!hubRes.success || !hubRes.data) {
      setHubError(hubRes.error || "Could not load today's solo modes.");
      setIsLoadingHub(false);
      return;
    }
    setHub(hubRes.data);
    if (pbRes.success && pbRes.data) {
      setEndlessPb(pbRes.data);
    }
    if (hubRes.data.casefile.status !== "IN_PROGRESS") {
      if (hubRes.data.imposter.status === "IN_PROGRESS") {
        setSelectedSoloMode("DAILY_IMPOSTER");
      } else {
        setSelectedSoloMode("IMPOSTER_ENDLESS");
      }
    }
    setIsLoadingHub(false);
  }, []);

  useEffect(() => {
    void loadHub();
  }, [loadHub]);

  const myBanner = getPlayerBanner(user?.banner);
  const myName = user?.name || savedUsername || "AGENT";
  const myTagline = user?.tagline?.trim() || undefined;

  const isEndless = selectedSoloMode === "IMPOSTER_ENDLESS";
  const selectedDailySummary =
    hub === null || isEndless
      ? null
      : selectedSoloMode === "DAILY_CASEFILE"
        ? hub.casefile
        : hub.imposter;

  const selectedFinished =
    selectedDailySummary !== null &&
    selectedDailySummary.status !== "IN_PROGRESS";

  const playHref = isEndless
    ? "/daily/endless"
    : selectedSoloMode === "DAILY_CASEFILE"
      ? "/daily/casefile"
      : "/daily/imposter";

  const playLabel = isEndless
    ? "Play Endless"
    : selectedFinished
      ? "View Result"
      : selectedSoloMode === "DAILY_CASEFILE"
        ? "Play Casefile"
        : "Play Imposter";

  const ranksHref = isEndless
    ? "/leaderboard?tab=endless"
    : selectedSoloMode === "DAILY_IMPOSTER"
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

          <div className="w-full max-w-md sm:w-[340px] sm:flex-none sm:h-[min(450px,calc(100dvh-285px))] sm:min-h-[360px] board-tray p-4 flex flex-col justify-between gap-2.5">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-vg-line shrink-0">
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
              <div className="flex-1 flex flex-col justify-center gap-2">
                <div className="h-[78px] rounded-xl bg-vg-well border border-vg-line animate-pulse" />
                <div className="h-[78px] rounded-xl bg-vg-well border border-vg-line animate-pulse" />
                <div className="h-[78px] rounded-xl bg-vg-well border border-vg-line animate-pulse" />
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
              <div className="flex-1 flex flex-col justify-center gap-2">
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
                        "w-full text-left rounded-xl border px-3.5 py-2.5 flex flex-col gap-1 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vg-accent",
                        active
                          ? "border-vg-accent bg-vg-surface-alt ring-1 ring-vg-accent/40 shadow-[0_2px_0_var(--vg-edge)]"
                          : "border-vg-line bg-vg-well/50 hover:border-vg-line-strong hover:bg-vg-surface-alt/50",
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-sm font-black tracking-tight text-vg-ink">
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

                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="text-vg-ink-soft font-medium">
                          {item.rule}
                        </span>
                        <span className="inline-flex items-center gap-1 font-semibold text-vg-ink-muted shrink-0">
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
                                {streak}d
                              </span>
                            </>
                          ) : (
                            <span>New</span>
                          )}
                        </span>
                      </div>
                    </button>
                  );
                })}

                <div className="pt-1 border-t border-vg-line/70">
                  <button
                    type="button"
                    onClick={() => setSelectedSoloMode("IMPOSTER_ENDLESS")}
                    aria-pressed={isEndless}
                    className={cn(
                      "w-full text-left rounded-xl border px-3.5 py-2.5 flex flex-col gap-1 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vg-accent",
                      isEndless
                        ? "border-vg-brass bg-vg-surface-alt ring-1 ring-vg-brass/45 shadow-[0_2px_0_var(--vg-edge)]"
                        : "border-vg-line bg-vg-well/50 hover:border-vg-line-strong hover:bg-vg-surface-alt/50",
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="font-display text-sm font-black tracking-tight text-vg-ink">
                          Imposter
                        </span>
                        <span className="px-1.5 py-0.5 rounded bg-vg-brass/18 text-vg-brass border border-vg-brass/40 font-mono text-[9px] font-black uppercase tracking-wider">
                          Endless
                        </span>
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold whitespace-nowrap shrink-0 bg-vg-surface border border-vg-line text-vg-ink-soft tabular-nums">
                        {endlessPb.bestRounds > 0
                          ? `PB ${endlessPb.bestRounds}r`
                          : "Unlimited"}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="text-vg-ink-soft font-medium">
                        3 hearts · combo streak
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold text-vg-ink-muted shrink-0">
                        <InfinityIcon className="h-3 w-3 text-vg-brass shrink-0" />
                        <span className="font-mono tabular-nums">
                          {endlessPb.bestScore > 0
                            ? `${endlessPb.bestScore} pts`
                            : "Anytime"}
                        </span>
                      </span>
                    </div>
                  </button>
                </div>
              </div>
            )}

            <div className="pt-2 border-t border-vg-line text-center shrink-0">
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
                  Daily resets at 00:00 UTC · Endless anytime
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
