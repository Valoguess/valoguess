"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Clock,
  Crosshair,
  Flame,
  MapPin,
  Play,
  RotateCcw,
  Sparkles,
  Trophy,
  UserPlus,
  Users,
} from "lucide-react";
import { getDailySoloHubAction } from "@/actions/soloDaily";
import { getAllEndlessPersonalBestsAction } from "@/actions/soloEndless";
import type {
  EndlessPersonalBest,
  EndlessSoloMode,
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

type SelectableSoloMode = SoloMode | EndlessSoloMode;
type SoloTrayTab = "daily" | "endless";

interface SoloLobbyStageProps {
  savedUsername: string;
  initialHub?: SoloDailyHub | null;
  initialEndlessPbs?: Record<EndlessSoloMode, EndlessPersonalBest> | null;
  initialHubError?: string | null;
}

const EMPTY_PB: EndlessPersonalBest = {
  bestScore: 0,
  bestRounds: 0,
  bestCombo: 0,
  totalRuns: 0,
};

const EMPTY_ALL_PBS: Record<EndlessSoloMode, EndlessPersonalBest> = {
  IMPOSTER_ENDLESS: EMPTY_PB,
  MAP_CALLOUTS: EMPTY_PB,
  ABILITY_BLITZ: EMPTY_PB,
  KILL_OR_TAG: EMPTY_PB,
};

const RANK_LABEL: Record<SoloRankTier, string> = {
  RADIANT: "Radiant",
  IMMORTAL: "Immortal",
  DIAMOND: "Diamond",
  GOLD: "Gold",
  UNRANKED: "",
};

const ENDLESS_MODE_META: Array<{
  mode: EndlessSoloMode;
  title: string;
  rule: string;
  href: string;
  ranksHref: string;
  playLabel: string;
  icon: typeof Users;
}> = [
  {
    mode: "IMPOSTER_ENDLESS",
    title: "Imposter",
    rule: "Odd agent out · 3 hearts",
    href: "/daily/endless",
    ranksHref: "/leaderboard?tab=endless&mode=imposter",
    playLabel: "Play Imposter",
    icon: Users,
  },
  {
    mode: "MAP_CALLOUTS",
    title: "Map Callouts",
    rule: "Drop pins · up to 5,000 pts",
    href: "/daily/callouts",
    ranksHref: "/leaderboard?tab=endless&mode=map-callouts",
    playLabel: "Play Callouts",
    icon: MapPin,
  },
  {
    mode: "ABILITY_BLITZ",
    title: "Ability Blitz",
    rule: "Match icons to agents",
    href: "/daily/abilities",
    ranksHref: "/leaderboard?tab=endless&mode=ability-blitz",
    playLabel: "Play Blitz",
    icon: Sparkles,
  },
  {
    mode: "KILL_OR_TAG",
    title: "Kill or Tag?",
    rule: "Damage & buy math",
    href: "/daily/kill-or-tag",
    ranksHref: "/leaderboard?tab=endless&mode=kill-or-tag",
    playLabel: "Play Kill or Tag",
    icon: Crosshair,
  },
];

function isEndlessMode(mode: SelectableSoloMode): mode is EndlessSoloMode {
  return (
    mode === "IMPOSTER_ENDLESS" ||
    mode === "MAP_CALLOUTS" ||
    mode === "ABILITY_BLITZ" ||
    mode === "KILL_OR_TAG"
  );
}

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

export function SoloLobbyStage({
  savedUsername,
  initialHub,
  initialEndlessPbs,
  initialHubError,
}: SoloLobbyStageProps) {
  const { user } = useAuthStore();
  const hasPreloaded = initialHub !== undefined || initialHubError !== undefined;
  const [hub, setHub] = useState<SoloDailyHub | null>(initialHub ?? null);
  const [endlessPbs, setEndlessPbs] = useState<
    Record<EndlessSoloMode, EndlessPersonalBest>
  >(initialEndlessPbs ?? EMPTY_ALL_PBS);
  const [isLoadingHub, setIsLoadingHub] = useState(!hasPreloaded);
  const [hubError, setHubError] = useState<string | null>(
    initialHubError ?? null,
  );
  const [trayTab, setTrayTab] = useState<SoloTrayTab>("endless");
  const [selectedDailyMode, setSelectedDailyMode] = useState<SoloMode>(() =>
    initialHub &&
    initialHub.casefile.status !== "IN_PROGRESS" &&
    initialHub.imposter.status === "IN_PROGRESS"
      ? "DAILY_IMPOSTER"
      : "DAILY_CASEFILE",
  );
  const [selectedEndlessMode, setSelectedEndlessMode] =
    useState<EndlessSoloMode>("IMPOSTER_ENDLESS");

  const loadHub = useCallback(async () => {
    setIsLoadingHub(true);
    setHubError(null);
    const [hubRes, pbRes] = await Promise.all([
      getDailySoloHubAction(),
      getAllEndlessPersonalBestsAction(),
    ]);
    if (!hubRes.success || !hubRes.data) {
      setHubError(hubRes.error || "Could not load today's solo modes.");
      setIsLoadingHub(false);
      return;
    }
    setHub(hubRes.data);
    if (pbRes.success && pbRes.data) {
      setEndlessPbs(pbRes.data);
    }
    if (
      hubRes.data.casefile.status !== "IN_PROGRESS" &&
      hubRes.data.imposter.status === "IN_PROGRESS"
    ) {
      setSelectedDailyMode("DAILY_IMPOSTER");
    }
    setIsLoadingHub(false);
  }, []);

  useEffect(() => {
    if (hasPreloaded) return;
    void loadHub();
  }, [hasPreloaded, loadHub]);

  const myBanner = getPlayerBanner(user?.banner);
  const myName = user?.name || savedUsername || "AGENT";
  const myTagline = user?.tagline?.trim() || undefined;

  const selectedSoloMode: SelectableSoloMode =
    trayTab === "endless" ? selectedEndlessMode : selectedDailyMode;
  const endlessSelected = isEndlessMode(selectedSoloMode);
  const activeEndlessMeta =
    ENDLESS_MODE_META.find((item) => item.mode === selectedEndlessMode) ??
    ENDLESS_MODE_META[0]!;

  const selectedDailySummary =
    hub === null || endlessSelected
      ? null
      : selectedDailyMode === "DAILY_CASEFILE"
        ? hub.casefile
        : hub.imposter;

  const selectedFinished =
    selectedDailySummary !== null &&
    selectedDailySummary.status !== "IN_PROGRESS";

  const playHref = endlessSelected
    ? activeEndlessMeta.href
    : selectedDailyMode === "DAILY_CASEFILE"
      ? "/daily/casefile"
      : "/daily/imposter";

  const playLabel = endlessSelected
    ? activeEndlessMeta.playLabel
    : selectedFinished
      ? "View Result"
      : selectedDailyMode === "DAILY_CASEFILE"
        ? "Play Casefile"
        : "Play Imposter";

  const ranksHref = endlessSelected
    ? activeEndlessMeta.ranksHref
    : selectedDailyMode === "DAILY_IMPOSTER"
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

          <div className="w-full max-w-md sm:w-[356px] sm:flex-none sm:h-[min(456px,calc(100dvh-285px))] sm:min-h-[380px] board-tray p-4 flex flex-col justify-between gap-2.5">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-vg-line shrink-0">
              <div className="inline-flex p-0.5 rounded-lg bg-vg-well border border-vg-line gap-0.5">
                <button
                  type="button"
                  onClick={() => setTrayTab("endless")}
                  aria-pressed={trayTab === "endless"}
                  className={cn(
                    "px-2.5 py-1 rounded-md text-xs font-display font-extrabold transition cursor-pointer",
                    trayTab === "endless"
                      ? "bg-vg-surface text-vg-brass shadow-xs"
                      : "text-vg-ink-muted hover:text-vg-ink",
                  )}
                >
                  Endless
                </button>
                <button
                  type="button"
                  onClick={() => setTrayTab("daily")}
                  aria-pressed={trayTab === "daily"}
                  className={cn(
                    "px-2.5 py-1 rounded-md text-xs font-display font-extrabold transition cursor-pointer",
                    trayTab === "daily"
                      ? "bg-vg-surface text-vg-ink shadow-xs"
                      : "text-vg-ink-muted hover:text-vg-ink",
                  )}
                >
                  Daily
                </button>
              </div>

              {trayTab === "daily" && hub ? (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-vg-well border border-vg-line text-[11px] font-semibold text-vg-ink-muted shrink-0">
                  <Clock className="h-3 w-3 text-vg-brass" />
                  <CountdownText
                    targetIso={hub.nextResetAt}
                    className="text-vg-ink font-bold"
                  />
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded bg-vg-brass/18 text-vg-brass border border-vg-brass/40 font-mono text-[9px] font-black uppercase tracking-wider shrink-0">
                  4 Modes
                </span>
              )}
            </div>

            {isLoadingHub ? (
              <div className="flex-1 flex flex-col justify-center gap-2">
                <div className="h-[68px] rounded-xl bg-vg-well border border-vg-line animate-pulse" />
                <div className="h-[68px] rounded-xl bg-vg-well border border-vg-line animate-pulse" />
                <div className="h-[68px] rounded-xl bg-vg-well border border-vg-line animate-pulse" />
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
            ) : trayTab === "daily" ? (
              <div className="flex-1 flex flex-col justify-center gap-2.5">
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
                  const active = selectedDailyMode === item.mode;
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
                      onClick={() => setSelectedDailyMode(item.mode)}
                      aria-pressed={active}
                      className={cn(
                        "w-full text-left rounded-xl border px-3.5 py-3 flex flex-col gap-1.5 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vg-accent",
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
              </div>
            ) : (
              <div className="flex-1 flex flex-col justify-center gap-1.5">
                {ENDLESS_MODE_META.map((item) => {
                  const active = selectedEndlessMode === item.mode;
                  const pb = endlessPbs[item.mode] ?? EMPTY_PB;
                  const Icon = item.icon;

                  return (
                    <button
                      key={item.mode}
                      type="button"
                      onClick={() => setSelectedEndlessMode(item.mode)}
                      aria-pressed={active}
                      className={cn(
                        "w-full text-left rounded-xl border px-3 py-2 flex items-center justify-between gap-2.5 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vg-accent",
                        active
                          ? "border-vg-brass bg-vg-surface-alt ring-1 ring-vg-brass/45 shadow-[0_2px_0_var(--vg-edge)]"
                          : "border-vg-line bg-vg-well/50 hover:border-vg-line-strong hover:bg-vg-surface-alt/50",
                      )}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className={cn(
                            "h-8 w-8 rounded-lg border flex items-center justify-center shrink-0",
                            active
                              ? "border-vg-brass/50 bg-vg-brass/18 text-vg-brass"
                              : "border-vg-line bg-vg-surface text-vg-ink-muted",
                          )}
                        >
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="min-w-0 flex flex-col">
                          <span className="font-display text-sm font-black tracking-tight text-vg-ink truncate">
                            {item.title}
                          </span>
                          <span className="text-[11px] font-medium text-vg-ink-soft truncate">
                            {item.rule}
                          </span>
                        </div>
                      </div>

                      <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold whitespace-nowrap shrink-0 bg-vg-surface border border-vg-line text-vg-ink-soft tabular-nums">
                        {item.mode === "MAP_CALLOUTS"
                          ? pb.bestScore > 0
                            ? `PB ${pb.bestScore.toLocaleString()}`
                            : "New"
                          : pb.bestRounds > 0
                            ? `PB ${pb.bestRounds}r`
                            : "New"}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            <div className="pt-2 border-t border-vg-line text-center shrink-0">
              {hub?.isAnonymous ? (
                <Link
                  href="/register"
                  className="inline-flex items-center justify-center gap-1.5 text-[11px] font-semibold text-vg-ink-muted hover:text-vg-ink transition"
                >
                  <UserPlus className="h-3 w-3 text-vg-mint shrink-0" />
                  <span>Guest mode · Create account to save scores</span>
                </Link>
              ) : (
                <span className="text-[11px] font-medium text-vg-ink-muted">
                  {trayTab === "daily"
                    ? "New daily puzzles at 00:00 UTC"
                    : "Play endlessly · climb the board"}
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
