"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Crown,
  Flame,
  Shield,
  Sparkles,
  Swords,
  Trophy,
  UserPlus,
  Users,
} from "lucide-react";
import { AgentPortrait } from "@/components/AgentPortrait";
import { getPlayerBanner } from "@/consts";
import {
  computeDailyProjectedRank,
  computeEndlessModeProjectedRank,
  computeEndlessOverallProjectedRank,
  computeProjectedRank,
  type LeaderboardTabId,
} from "@/lib/leaderboardPreview";
import type { GuestDailyLeaderboardData } from "@/services/soloDaily";
import type { GuestEndlessLeaderboardData } from "@/services/soloEndless";
import type {
  EndlessLeaderboardEntry,
  EndlessOverallLeaderboardEntry,
  EndlessSoloMode,
  SoloLeaderboardEntry,
  SoloMode,
} from "@/lib/solo/types";
import { cn } from "@/lib/utils";
import type {
  LeaderboardData,
  LeaderboardEntry,
  LeaderboardSpotlight,
} from "@/services/leaderboard";

type ActiveBoardTab = LeaderboardTabId | "daily" | "endless";

interface DailyBoardData {
  dateKey: string;
  casefile: SoloLeaderboardEntry[];
  imposter: SoloLeaderboardEntry[];
}

type EndlessBoardData = Record<EndlessSoloMode, EndlessLeaderboardEntry[]>;
type EndlessBoardFilter = "OVERALL" | EndlessSoloMode;

const ENDLESS_MODE_OPTIONS: Array<{
  mode: EndlessSoloMode;
  param: string;
  label: string;
  shortLabel: string;
  href: string;
}> = [
  {
    mode: "IMPOSTER_ENDLESS",
    param: "imposter",
    label: "Imposter",
    shortLabel: "Imp",
    href: "/daily/endless",
  },
  {
    mode: "MAP_CALLOUTS",
    param: "map-callouts",
    label: "Map Callouts",
    shortLabel: "Map",
    href: "/daily/callouts",
  },
  {
    mode: "ABILITY_BLITZ",
    param: "ability-blitz",
    label: "Ability Blitz",
    shortLabel: "Blitz",
    href: "/daily/abilities",
  },
  {
    mode: "KILL_OR_TAG",
    param: "kill-or-tag",
    label: "Kill or Tag?",
    shortLabel: "KoT",
    href: "/daily/kill-or-tag",
  },
];

function resolveEndlessModeParam(param: string | null): EndlessBoardFilter {
  if (!param || param === "overall") return "OVERALL";
  return (
    ENDLESS_MODE_OPTIONS.find((item) => item.param === param)?.mode ?? "OVERALL"
  );
}

interface LeaderboardClientProps {
  data: LeaderboardData;
  currentUserId?: string;
  isAnonymous: boolean;
  guestEntry?: LeaderboardEntry | null;
  guestEndless?: GuestEndlessLeaderboardData | null;
  guestDaily?: GuestDailyLeaderboardData | null;
  dailyData?: DailyBoardData;
  endlessOverallData?: EndlessOverallLeaderboardEntry[];
  endlessData?: EndlessBoardData;
}

const TABS: { id: ActiveBoardTab; label: string }[] = [
  { id: "endless", label: "Endless" },
  { id: "daily", label: "Daily" },
  { id: "regulars", label: "Table Regulars" },
  { id: "guessAgent", label: "Guess the Agent" },
  { id: "callouts", label: "Callouts" },
  { id: "weekly", label: "This Week" },
];

function getAvatarSrc(entry: {
  image?: string | null;
  banner?: string | null;
}): string {
  if (
    entry.image &&
    (entry.image.startsWith("https://") || entry.image.startsWith("/"))
  ) {
    return entry.image;
  }
  return getPlayerBanner(entry.banner).cardPath;
}

function SpotlightIcon({ id }: { id: LeaderboardSpotlight["id"] }) {
  switch (id) {
    case "regular":
      return <Flame className="h-4 w-4 text-vg-accent" />;
    case "igl":
      return <Crown className="h-4 w-4 text-[#E5A93C]" />;
    case "operative":
      return <Shield className="h-4 w-4 text-vg-defense" />;
    case "weekly":
      return <Sparkles className="h-4 w-4 text-vg-mint" />;
  }
}

function RankBadge({ rank }: { rank: number }) {
  if (rank === 1) {
    return (
      <span className="h-7 w-7 rounded-md bg-[#E5A93C] text-[#1D1E20] font-mono text-xs font-bold flex items-center justify-center shrink-0">
        1
      </span>
    );
  }
  if (rank === 2) {
    return (
      <span className="h-7 w-7 rounded-md bg-[#C8CFD8] text-[#1D1E20] font-mono text-xs font-bold flex items-center justify-center shrink-0">
        2
      </span>
    );
  }
  if (rank === 3) {
    return (
      <span className="h-7 w-7 rounded-md bg-[#B87A4B] text-[#FAF7F0] font-mono text-xs font-bold flex items-center justify-center shrink-0">
        3
      </span>
    );
  }
  return (
    <span className="h-7 w-7 rounded-md bg-vg-canvas border border-vg-line text-vg-ink-muted font-mono text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
      {rank}
    </span>
  );
}

function renderTabStats(entry: LeaderboardEntry, tab: LeaderboardTabId) {
  if (tab === "regulars") {
    return (
      <>
        <StatChip label="Games" value={entry.totalGames} accent />
        <StatChip label="Wins" value={entry.totalWins} />
        <span className="text-[11px] font-mono text-vg-ink-muted tabular-nums">
          {entry.guessAgentGames} 1v1 · {entry.calloutsGames} CO
        </span>
      </>
    );
  }
  if (tab === "guessAgent") {
    return (
      <>
        <StatChip label="Games" value={entry.guessAgentGames} accent />
        <StatChip label="Wins" value={entry.guessAgentWins} />
      </>
    );
  }
  if (tab === "callouts") {
    return (
      <>
        <StatChip label="Games" value={entry.calloutsGames} accent />
        <StatChip label="IGL" value={entry.iglWins} />
        <StatChip label="Op" value={entry.operativeWins} />
      </>
    );
  }
  return (
    <>
      <StatChip label="7d Games" value={entry.weeklyGames} accent />
      <StatChip label="Wins" value={entry.weeklyWins} />
    </>
  );
}

export function LeaderboardClient({
  data,
  currentUserId,
  isAnonymous,
  guestEntry = null,
  guestEndless = null,
  guestDaily = null,
  dailyData,
  endlessOverallData = [],
  endlessData,
}: LeaderboardClientProps) {
  const searchParams = useSearchParams();
  const initialTabParam = searchParams.get("tab");
  const initialTab: ActiveBoardTab =
    initialTabParam === "regulars" ||
    initialTabParam === "guessAgent" ||
    initialTabParam === "callouts" ||
    initialTabParam === "weekly" ||
    initialTabParam === "endless" ||
    initialTabParam === "daily"
      ? initialTabParam
      : "endless";
  const [activeTab, setActiveTab] = useState<ActiveBoardTab>(initialTab);
  const [dailyMode, setDailyMode] = useState<SoloMode>(
    searchParams.get("mode") === "imposter"
      ? "DAILY_IMPOSTER"
      : "DAILY_CASEFILE",
  );
  const [endlessMode, setEndlessMode] = useState<EndlessBoardFilter>(
    resolveEndlessModeParam(searchParams.get("mode")),
  );

  const isDailyTab = activeTab === "daily";
  const isEndlessTab = activeTab === "endless";
  const isEndlessOverall = endlessMode === "OVERALL";
  const standardTab: LeaderboardTabId =
    isDailyTab || isEndlessTab ? "regulars" : activeTab;

  const activeEndlessMeta = isEndlessOverall
    ? null
    : ENDLESS_MODE_OPTIONS.find((item) => item.mode === endlessMode) ??
      ENDLESS_MODE_OPTIONS[0]!;
  const endlessRows = isEndlessOverall
    ? []
    : endlessData?.[endlessMode] ?? [];

  const myEndlessRankIndex =
    currentUserId && !isAnonymous
      ? isEndlessOverall
        ? endlessOverallData.findIndex((entry) => entry.userId === currentUserId)
        : endlessRows.findIndex((entry) => entry.userId === currentUserId)
      : -1;

  const dailyRows =
    dailyMode === "DAILY_IMPOSTER"
      ? dailyData?.imposter ?? []
      : dailyData?.casefile ?? [];

  const myDailyRankIndex =
    currentUserId && !isAnonymous
      ? dailyRows.findIndex((entry) => entry.userId === currentUserId)
      : -1;

  const rows =
    standardTab === "regulars"
      ? data.regulars
      : standardTab === "guessAgent"
        ? data.guessAgent
        : standardTab === "callouts"
          ? data.callouts
          : data.weekly;

  const activeTabLabel =
    TABS.find((tab) => tab.id === activeTab)?.label ?? "Table Regulars";

  const myRankIndex =
    currentUserId && !isAnonymous
      ? rows.findIndex((entry) => entry.userId === currentUserId)
      : -1;

  const guestProjection =
    isAnonymous && !isDailyTab && !isEndlessTab
      ? computeProjectedRank(rows, guestEntry, standardTab)
      : null;
  const overallProjection = isAnonymous
    ? computeProjectedRank(data.regulars, guestEntry, "regulars")
    : null;

  const endlessOverallProjection = isAnonymous
    ? computeEndlessOverallProjectedRank(
        endlessOverallData,
        guestEndless?.overall ?? null,
      )
    : null;
  const activeGuestEndlessMode = !isEndlessOverall
    ? guestEndless?.byMode[endlessMode] ?? null
    : null;
  const endlessModeProjection =
    isAnonymous && !isEndlessOverall
      ? computeEndlessModeProjectedRank(endlessRows, activeGuestEndlessMode)
      : null;
  const activeGuestDaily =
    dailyMode === "DAILY_IMPOSTER"
      ? guestDaily?.imposter ?? null
      : guestDaily?.casefile ?? null;
  const dailyProjection = isAnonymous
    ? computeDailyProjectedRank(dailyRows, activeGuestDaily)
    : null;

  const topBannerPreview: {
    rank: number;
    avatarSource: { image?: string | null; banner?: string | null; name: string };
    heading: string;
    description: string;
    chips: Array<{ label: string; value: number; accent?: boolean }>;
  } | null = !isAnonymous
    ? null
    : isEndlessTab && isEndlessOverall && endlessOverallProjection && guestEndless?.overall
      ? {
          rank: endlessOverallProjection.rank,
          avatarSource: guestEndless.overall,
          heading: `You'd rank #${endlessOverallProjection.rank} on Endless Overall`,
          description:
            endlessOverallProjection.rank === 1
              ? "Your guest runs are enough to take the top spot right now. Sign in to lock it in."
              : `Just ${endlessOverallProjection.gapToNext} ${endlessOverallProjection.gapToNext === 1 ? "round" : "rounds"} behind #${endlessOverallProjection.nextRank}. Sign in to keep your runs and show up on the board.`,
          chips: [
            { label: "Rounds", value: guestEndless.overall.totalBestRounds, accent: true },
            { label: "Modes", value: guestEndless.overall.modesPlayed },
          ],
        }
      : isEndlessTab && !isEndlessOverall && endlessModeProjection && activeGuestEndlessMode && activeEndlessMeta
        ? {
            rank: endlessModeProjection.rank,
            avatarSource: activeGuestEndlessMode,
            heading: `You'd rank #${endlessModeProjection.rank} on ${activeEndlessMeta.label}`,
            description:
              endlessModeProjection.rank === 1
                ? "Your guest run is enough to take the top spot right now. Sign in to lock it in."
                : `Just ${endlessModeProjection.gapToNext} pts behind #${endlessModeProjection.nextRank}. Sign in to keep your best run and show up on the board.`,
            chips: [
              { label: "Score", value: activeGuestEndlessMode.score, accent: true },
              { label: "Rounds", value: activeGuestEndlessMode.roundsCleared },
            ],
          }
        : isDailyTab && dailyProjection && activeGuestDaily
          ? {
              rank: dailyProjection.rank,
              avatarSource: activeGuestDaily,
              heading: `You'd rank #${dailyProjection.rank} on Daily ${dailyMode === "DAILY_IMPOSTER" ? "Imposter" : "Casefile"}`,
              description:
                dailyProjection.rank === 1
                  ? "Your guest puzzle score takes #1 today. Sign in to lock it in."
                  : `Just ${dailyProjection.gapToNext} pts behind #${dailyProjection.nextRank}. Sign in to keep your daily streaks and show up on the board.`,
              chips: [
                { label: "Score", value: activeGuestDaily.score, accent: true },
                { label: "Attempts", value: activeGuestDaily.attemptsUsed },
              ],
            }
          : !isDailyTab && !isEndlessTab && guestProjection && guestEntry
            ? {
                rank: guestProjection.rank,
                avatarSource: guestEntry,
                heading: `You'd rank #${guestProjection.rank} on ${activeTabLabel}`,
                description:
                  guestProjection.rank === 1
                    ? "Your guest stats are enough to take the top spot right now. Sign in to lock it in."
                    : `Just ${guestProjection.gamesToNextRank} ${guestProjection.gamesToNextRank === 1 ? "game" : "games"} behind #${guestProjection.nextRank}. Sign in to keep your matches and show up on the board.`,
                chips: [
                  { label: "Games", value: guestEntry.totalGames, accent: true },
                  { label: "Wins", value: guestEntry.totalWins },
                ],
              }
            : endlessOverallProjection && guestEndless?.overall
              ? {
                  rank: endlessOverallProjection.rank,
                  avatarSource: guestEndless.overall,
                  heading: `You'd rank #${endlessOverallProjection.rank} on Endless Overall`,
                  description:
                    endlessOverallProjection.rank === 1
                      ? "Your guest runs are enough to take the top spot right now. Sign in to lock it in."
                      : `Just ${endlessOverallProjection.gapToNext} ${endlessOverallProjection.gapToNext === 1 ? "round" : "rounds"} behind #${endlessOverallProjection.nextRank}. Sign in to keep your runs and show up on the board.`,
                  chips: [
                    { label: "Rounds", value: guestEndless.overall.totalBestRounds, accent: true },
                    { label: "Modes", value: guestEndless.overall.modesPlayed },
                  ],
                }
              : overallProjection && guestEntry
                ? {
                    rank: overallProjection.rank,
                    avatarSource: guestEntry,
                    heading: `You'd rank #${overallProjection.rank} overall`,
                    description:
                      overallProjection.rank === 1
                        ? "Your guest stats are enough to take the top spot right now. Sign in to lock it in."
                        : `Just ${overallProjection.gamesToNextRank} ${overallProjection.gamesToNextRank === 1 ? "game" : "games"} behind #${overallProjection.nextRank}. Sign in to keep your matches and show up on the board.`,
                    chips: [
                      { label: "Games", value: guestEntry.totalGames, accent: true },
                      { label: "Wins", value: guestEntry.totalWins },
                    ],
                  }
                : null;

  const displayEndlessOverallRows: Array<{
    key: string;
    rank: number;
    entry: EndlessOverallLeaderboardEntry;
    isGuestPreview: boolean;
  }> = endlessOverallData.map((entry, idx) => ({
    key: `endless-overall-${entry.userId}`,
    rank:
      endlessOverallProjection && idx >= endlessOverallProjection.insertIndex
        ? idx + 2
        : idx + 1,
    entry,
    isGuestPreview: false,
  }));

  if (isAnonymous && guestEndless?.overall && endlessOverallProjection) {
    displayEndlessOverallRows.splice(endlessOverallProjection.insertIndex, 0, {
      key: `guest-endless-overall-${guestEndless.overall.userId}`,
      rank: endlessOverallProjection.rank,
      entry: guestEndless.overall,
      isGuestPreview: true,
    });
  }

  const displayEndlessModeRows: Array<{
    key: string;
    rank: number;
    entry: EndlessLeaderboardEntry;
    isGuestPreview: boolean;
  }> = endlessRows.map((entry, idx) => ({
    key: `endless-${endlessMode}-${entry.userId}`,
    rank:
      endlessModeProjection && idx >= endlessModeProjection.insertIndex
        ? idx + 2
        : idx + 1,
    entry,
    isGuestPreview: false,
  }));

  if (isAnonymous && activeGuestEndlessMode && endlessModeProjection) {
    displayEndlessModeRows.splice(endlessModeProjection.insertIndex, 0, {
      key: `guest-endless-${endlessMode}-${activeGuestEndlessMode.userId}`,
      rank: endlessModeProjection.rank,
      entry: activeGuestEndlessMode,
      isGuestPreview: true,
    });
  }

  const displayDailyRows: Array<{
    key: string;
    rank: number;
    entry: SoloLeaderboardEntry;
    isGuestPreview: boolean;
  }> = dailyRows.map((entry, idx) => ({
    key: `${dailyMode}-${entry.userId}`,
    rank:
      dailyProjection && idx >= dailyProjection.insertIndex ? idx + 2 : idx + 1,
    entry,
    isGuestPreview: false,
  }));

  if (isAnonymous && activeGuestDaily && dailyProjection) {
    displayDailyRows.splice(dailyProjection.insertIndex, 0, {
      key: `guest-daily-${dailyMode}-${activeGuestDaily.userId}`,
      rank: dailyProjection.rank,
      entry: activeGuestDaily,
      isGuestPreview: true,
    });
  }

  const displayRows: Array<{
    key: string;
    rank: number;
    entry: LeaderboardEntry;
    isGuestPreview: boolean;
  }> = rows.map((entry, idx) => ({
    key: entry.userId,
    rank: guestProjection && idx >= guestProjection.insertIndex ? idx + 2 : idx + 1,
    entry,
    isGuestPreview: false,
  }));

  if (isAnonymous && guestEntry && guestProjection) {
    displayRows.splice(guestProjection.insertIndex, 0, {
      key: `guest-preview-${guestEntry.userId}`,
      rank: guestProjection.rank,
      entry: guestEntry,
      isGuestPreview: true,
    });
  }

  return (
    <div className="relative min-h-full w-full bg-tabletop text-vg-ink font-body">
      <div className="max-w-5xl w-full mx-auto px-3 sm:px-6 py-6 sm:py-8 flex flex-col gap-5">
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-black tracking-tight text-vg-ink">
              Table <span className="text-vg-accent">Board</span>
            </h1>
            <p className="text-sm text-vg-ink-muted mt-1 max-w-xl">
              Game-night regulars and fun role titles across signed-in accounts — no ELO, no sweaty grind.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-vg-surface border border-vg-line text-xs font-semibold text-vg-ink-soft self-start sm:self-auto shrink-0">
            <Users className="h-3.5 w-3.5 text-vg-ink-muted" />
            <span className="font-mono tabular-nums">
              {data.totalTrackedPlayers}
            </span>
            <span>
              {data.totalTrackedPlayers === 1 ? "player" : "players"} on the board
            </span>
          </div>
        </header>

        {isAnonymous &&
          (topBannerPreview ? (
            <div className="card-standee p-4 sm:p-5 border border-vg-brass/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="h-14 w-14 rounded-xl bg-[#E5A93C] text-[#1D1E20] flex flex-col items-center justify-center shrink-0 shadow-[0_3px_0_rgba(0,0,0,0.28)]">
                  <span className="text-[9px] font-display font-black uppercase tracking-wider leading-none opacity-80">
                    Rank
                  </span>
                  <span className="font-mono text-2xl font-black leading-tight tabular-nums">
                    #{topBannerPreview.rank}
                  </span>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative h-6 w-6 rounded-md overflow-hidden bg-[#1D1E20] border border-vg-card-border shrink-0">
                      <AgentPortrait
                        src={getAvatarSrc(topBannerPreview.avatarSource)}
                        alt={topBannerPreview.avatarSource.name}
                        sizes="24px"
                        className="object-cover object-top"
                      />
                    </div>
                    <p className="font-display text-sm sm:text-base font-black text-vg-card-ink leading-tight">
                      {topBannerPreview.heading}
                    </p>
                    <span className="px-1.5 py-0.5 rounded bg-vg-brass/18 border border-vg-brass/45 text-vg-brass text-[9px] font-display font-extrabold uppercase tracking-wide">
                      Preview
                    </span>
                  </div>

                  <p className="text-xs text-vg-card-muted mt-1 leading-relaxed">
                    {topBannerPreview.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-1.5 mt-2">
                    {topBannerPreview.chips.map((chip) => (
                      <StatChip
                        key={chip.label}
                        label={chip.label}
                        value={chip.value}
                        accent={chip.accent}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <Link
                href="/signup"
                className="token-btn-red px-4 py-2.5 text-xs font-display font-extrabold uppercase tracking-wider inline-flex items-center justify-center gap-1.5 shrink-0 hover:brightness-105 transition"
              >
                <UserPlus className="h-3.5 w-3.5" />
                <span>Claim #{topBannerPreview.rank} Spot</span>
              </Link>
            </div>
          ) : (
            <div className="board-tray p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-vg-brass/50">
              <div className="min-w-0">
                <p className="font-display text-sm font-black text-vg-ink">
                  Preview your rank
                </p>
                <p className="text-xs text-vg-ink-muted mt-0.5">
                  Play a match as Guest to see where you&apos;d land, or sign in now to save your progress and claim a spot.
                </p>
              </div>
              <Link
                href="/signup"
                className="token-btn-red px-4 py-2 text-xs font-display font-extrabold uppercase tracking-wider inline-flex items-center justify-center gap-1.5 shrink-0 hover:brightness-105 transition"
              >
                <UserPlus className="h-3.5 w-3.5" />
                <span>Save Progress</span>
              </Link>
            </div>
          ))}

        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {data.spotlights.map((spotlight) => (
            <div
              key={spotlight.id}
              className="board-tray p-3.5 flex flex-col gap-3 min-w-0"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-display text-xs font-black uppercase tracking-wide text-vg-ink-soft">
                  <SpotlightIcon id={spotlight.id} />
                  <span>{spotlight.title}</span>
                </span>
              </div>

              {spotlight.entry ? (
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="relative h-10 w-10 rounded-lg overflow-hidden bg-[#1D1E20] border border-vg-card-border shrink-0">
                    <AgentPortrait
                      src={getAvatarSrc(spotlight.entry)}
                      alt={spotlight.entry.name}
                      sizes="40px"
                      className="object-cover object-top"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-sm font-black text-vg-ink truncate leading-tight">
                      {spotlight.entry.name}
                    </p>
                    <p className="text-[11px] font-mono font-bold text-vg-ink-muted truncate mt-0.5 tabular-nums">
                      {spotlight.statLabel}
                    </p>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-vg-ink-muted font-medium py-2">
                  Up for grabs
                </p>
              )}
            </div>
          ))}
        </section>

        <section className="flex flex-col gap-3">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="tile-well p-1 border border-vg-line inline-flex flex-wrap gap-1 self-start">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "px-3 py-1.5 rounded-md text-xs font-display font-extrabold transition cursor-pointer",
                    activeTab === tab.id
                      ? "bg-vg-surface text-vg-ink border border-vg-line shadow-xs"
                      : "text-vg-ink-muted hover:text-vg-ink",
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {!isAnonymous && currentUserId && (
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-vg-surface border border-vg-line text-xs font-semibold text-vg-ink-soft self-start md:self-auto">
                <Trophy className="h-3.5 w-3.5 text-[#E5A93C]" />
                {isDailyTab ? (
                  myDailyRankIndex >= 0 ? (
                    <span>
                      Your standing:{" "}
                      <strong className="font-mono text-vg-ink tabular-nums">
                        #{myDailyRankIndex + 1}
                      </strong>
                    </span>
                  ) : (
                    <span>Play today&apos;s puzzle to join</span>
                  )
                ) : isEndlessTab ? (
                  myEndlessRankIndex >= 0 ? (
                    <span>
                      {isEndlessOverall ? "Your standing: " : "Your best: "}
                      <strong className="font-mono text-vg-ink tabular-nums">
                        #{myEndlessRankIndex + 1}
                      </strong>
                    </span>
                  ) : (
                    <span>
                      {isEndlessOverall
                        ? "Play any Endless mode to join"
                        : `Play ${activeEndlessMeta?.label ?? "Endless"} to join`}
                    </span>
                  )
                ) : myRankIndex >= 0 ? (
                  <span>
                    Your standing:{" "}
                    <strong className="font-mono text-vg-ink tabular-nums">
                      #{myRankIndex + 1}
                    </strong>
                  </span>
                ) : (
                  <span>Play a match to join this board</span>
                )}
              </div>
            )}
          </div>

          {isEndlessTab ? (
            <div className="flex flex-col gap-3">
              <div className="inline-flex flex-wrap p-1 rounded-lg bg-vg-well border border-vg-line gap-1 self-start">
                <button
                  type="button"
                  onClick={() => setEndlessMode("OVERALL")}
                  aria-pressed={isEndlessOverall}
                  className={cn(
                    "px-3 py-1 rounded-md text-xs font-display font-bold transition cursor-pointer inline-flex items-center gap-1.5",
                    isEndlessOverall
                      ? "bg-vg-ink text-vg-canvas"
                      : "text-vg-ink-muted hover:text-vg-ink",
                  )}
                >
                  <span>Overall</span>
                </button>
                {ENDLESS_MODE_OPTIONS.map((item) => {
                  const active = endlessMode === item.mode;
                  return (
                    <button
                      key={item.mode}
                      type="button"
                      onClick={() => setEndlessMode(item.mode)}
                      aria-pressed={active}
                      className={cn(
                        "px-3 py-1 rounded-md text-xs font-display font-bold transition cursor-pointer inline-flex items-center gap-1.5",
                        active
                          ? "bg-vg-ink text-vg-canvas"
                          : "text-vg-ink-muted hover:text-vg-ink",
                      )}
                    >
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="board-tray overflow-hidden">
                {isEndlessOverall ? (
                  displayEndlessOverallRows.length === 0 ? (
                    <div className="p-10 sm:p-12 flex flex-col items-center justify-center text-center gap-4">
                      <div className="tile-well h-12 w-12 flex items-center justify-center text-vg-ink-muted border border-vg-line">
                        <Trophy className="h-6 w-6" />
                      </div>
                      <div className="space-y-1">
                        <p className="font-display text-base font-black text-vg-ink">
                          No Endless runs yet
                        </p>
                        <p className="text-xs text-vg-ink-muted max-w-xs">
                          Play any Endless mode signed in to climb the overall board.
                        </p>
                      </div>
                      <Link
                        href="/lobby?mode=solo"
                        className="token-btn-red px-5 py-2.5 text-xs font-display font-extrabold uppercase tracking-wider inline-flex items-center gap-2 hover:brightness-105 transition"
                      >
                        <span>Play Endless</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  ) : (
                    <div className="divide-y divide-vg-line/70">
                      <div className="hidden sm:grid sm:grid-cols-[44px_1fr_auto] items-center gap-3 px-4 py-2.5 bg-vg-surface-alt/50 text-[11px] font-display font-bold uppercase tracking-wider text-vg-ink-muted">
                        <span>Rank</span>
                        <span>Player</span>
                        <span className="text-right pr-1">Combined PBs</span>
                      </div>

                      {displayEndlessOverallRows.map(
                        ({ key, rank, entry, isGuestPreview }) => {
                          const isMe =
                            !isGuestPreview &&
                            !isAnonymous &&
                            entry.userId === currentUserId;
                          const breakdown = ENDLESS_MODE_OPTIONS.filter(
                            (item) => (entry.modeRounds[item.mode] ?? 0) > 0,
                          )
                            .map(
                              (item) =>
                                `${item.shortLabel} ${entry.modeRounds[item.mode]}`,
                            )
                            .join(" · ");

                          return (
                            <div
                              key={key}
                              className={cn(
                                "flex flex-col sm:grid sm:grid-cols-[44px_1fr_auto] sm:items-center gap-2.5 sm:gap-3 px-4 py-3 transition",
                                isGuestPreview
                                  ? "bg-vg-brass/12 border-y border-dashed border-vg-brass/65"
                                  : isMe
                                    ? "bg-vg-accent/8"
                                    : "hover:bg-vg-surface-alt/35",
                              )}
                            >
                              <div className="flex items-center gap-3 min-w-0 sm:contents">
                                {isGuestPreview ? (
                                  <span className="h-7 w-7 rounded-md bg-vg-brass/20 border border-dashed border-vg-brass text-vg-brass font-mono text-xs font-black flex items-center justify-center shrink-0 tabular-nums">
                                    {rank}
                                  </span>
                                ) : (
                                  <RankBadge rank={rank} />
                                )}

                                <div className="flex items-center gap-3 min-w-0 flex-1">
                                  <div
                                    className={cn(
                                      "relative h-10 w-10 rounded-lg overflow-hidden bg-[#1D1E20] border shrink-0",
                                      isGuestPreview
                                        ? "border-vg-brass"
                                        : "border-vg-card-border",
                                    )}
                                  >
                                    <AgentPortrait
                                      src={getAvatarSrc(entry)}
                                      alt={entry.name}
                                      sizes="40px"
                                      className="object-cover object-top"
                                    />
                                  </div>

                                  <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                                      <span className="font-display text-sm font-black text-vg-ink truncate">
                                        {entry.name}
                                      </span>
                                      {isGuestPreview && (
                                        <span className="px-1.5 py-0.5 rounded bg-vg-brass/20 border border-vg-brass/45 text-vg-brass text-[9px] font-display font-extrabold uppercase tracking-wide shrink-0">
                                          Preview · You
                                        </span>
                                      )}
                                      {isMe && (
                                        <span className="px-1.5 py-0.5 rounded-sm bg-vg-accent text-[#FAF7F0] text-[10px] font-display font-black uppercase shrink-0">
                                          You
                                        </span>
                                      )}
                                    </div>
                                    <p className="text-[11px] text-vg-ink-muted truncate font-mono tabular-nums">
                                      {isGuestPreview ? (
                                        <Link
                                          href="/signup"
                                          className="inline-flex items-center gap-1 text-vg-brass font-sans font-semibold hover:underline underline-offset-2"
                                        >
                                          <span>Sign in to claim this spot</span>
                                          <ArrowRight className="h-3 w-3" />
                                        </Link>
                                      ) : (
                                        <>
                                          {entry.modesPlayed}/4 modes
                                          {breakdown ? ` · ${breakdown}` : ""}
                                        </>
                                      )}
                                    </p>
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center gap-2 pl-10 sm:pl-0 sm:justify-end flex-wrap">
                                <StatChip
                                  label="Rounds"
                                  value={entry.totalBestRounds}
                                  accent
                                />
                              </div>
                            </div>
                          );
                        },
                      )}
                    </div>
                  )
                ) : displayEndlessModeRows.length === 0 ? (
                  <div className="p-10 sm:p-12 flex flex-col items-center justify-center text-center gap-4">
                    <div className="tile-well h-12 w-12 flex items-center justify-center text-vg-ink-muted border border-vg-line">
                      <Trophy className="h-6 w-6" />
                    </div>
                    <div className="space-y-1">
                      <p className="font-display text-base font-black text-vg-ink">
                        No {activeEndlessMeta?.label ?? "Endless"} runs yet
                      </p>
                      <p className="text-xs text-vg-ink-muted max-w-xs">
                        Clear at least 1 round signed in to claim #1.
                      </p>
                    </div>
                    <Link
                      href={activeEndlessMeta?.href ?? "/lobby?mode=solo"}
                      className="token-btn-red px-5 py-2.5 text-xs font-display font-extrabold uppercase tracking-wider inline-flex items-center gap-2 hover:brightness-105 transition"
                    >
                      <span>Play {activeEndlessMeta?.label ?? "Endless"}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                ) : (
                  <div className="divide-y divide-vg-line/70">
                    <div className="hidden sm:grid sm:grid-cols-[44px_1fr_auto] items-center gap-3 px-4 py-2.5 bg-vg-surface-alt/50 text-[11px] font-display font-bold uppercase tracking-wider text-vg-ink-muted">
                      <span>Rank</span>
                      <span>Player</span>
                      <span className="text-right pr-1">Best Run</span>
                    </div>

                    {displayEndlessModeRows.map(
                      ({ key, rank, entry, isGuestPreview }) => {
                        const isMe =
                          !isGuestPreview &&
                          !isAnonymous &&
                          entry.userId === currentUserId;

                        return (
                          <div
                            key={key}
                            className={cn(
                              "flex flex-col sm:grid sm:grid-cols-[44px_1fr_auto] sm:items-center gap-2.5 sm:gap-3 px-4 py-3 transition",
                              isGuestPreview
                                ? "bg-vg-brass/12 border-y border-dashed border-vg-brass/65"
                                : isMe
                                  ? "bg-vg-accent/8"
                                  : "hover:bg-vg-surface-alt/35",
                            )}
                          >
                            <div className="flex items-center gap-3 min-w-0 sm:contents">
                              {isGuestPreview ? (
                                <span className="h-7 w-7 rounded-md bg-vg-brass/20 border border-dashed border-vg-brass text-vg-brass font-mono text-xs font-black flex items-center justify-center shrink-0 tabular-nums">
                                  {rank}
                                </span>
                              ) : (
                                <RankBadge rank={rank} />
                              )}

                              <div className="flex items-center gap-3 min-w-0 flex-1">
                                <div
                                  className={cn(
                                    "relative h-10 w-10 rounded-lg overflow-hidden bg-[#1D1E20] border shrink-0",
                                    isGuestPreview
                                      ? "border-vg-brass"
                                      : "border-vg-card-border",
                                  )}
                                >
                                  <AgentPortrait
                                    src={getAvatarSrc(entry)}
                                    alt={entry.name}
                                    sizes="40px"
                                    className="object-cover object-top"
                                  />
                                </div>

                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                                    <span className="font-display text-sm font-black text-vg-ink truncate">
                                      {entry.name}
                                    </span>
                                    {isGuestPreview && (
                                      <span className="px-1.5 py-0.5 rounded bg-vg-brass/20 border border-vg-brass/45 text-vg-brass text-[9px] font-display font-extrabold uppercase tracking-wide shrink-0">
                                        Preview · You
                                      </span>
                                    )}
                                    {isMe && (
                                      <span className="px-1.5 py-0.5 rounded-sm bg-vg-accent text-[#FAF7F0] text-[10px] font-display font-black uppercase shrink-0">
                                        You
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-[11px] text-vg-ink-muted truncate">
                                    {isGuestPreview ? (
                                      <Link
                                        href="/signup"
                                        className="inline-flex items-center gap-1 text-vg-brass font-semibold hover:underline underline-offset-2"
                                      >
                                        <span>Sign in to claim this spot</span>
                                        <ArrowRight className="h-3 w-3" />
                                      </Link>
                                    ) : (
                                      <>
                                        {entry.roundsCleared}{" "}
                                        {entry.roundsCleared === 1
                                          ? "round"
                                          : "rounds"}{" "}
                                        · {entry.bestCombo}x max combo
                                      </>
                                    )}
                                  </p>
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 pl-10 sm:pl-0 sm:justify-end flex-wrap">
                              <StatChip label="Score" value={entry.score} accent />
                            </div>
                          </div>
                        );
                      },
                    )}
                  </div>
                )}
              </div>
            </div>
          ) : isDailyTab ? (
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="inline-flex p-1 rounded-lg bg-vg-well border border-vg-line gap-1">
                  <button
                    type="button"
                    onClick={() => setDailyMode("DAILY_CASEFILE")}
                    aria-pressed={dailyMode === "DAILY_CASEFILE"}
                    className={cn(
                      "px-3 py-1 rounded-md text-xs font-display font-bold transition cursor-pointer inline-flex items-center gap-1.5",
                      dailyMode === "DAILY_CASEFILE"
                        ? "bg-vg-ink text-vg-canvas"
                        : "text-vg-ink-muted hover:text-vg-ink",
                    )}
                  >
                    <span>Casefile</span>
                    <span
                      className={cn(
                        "px-1 py-px rounded font-mono text-[9px] font-black uppercase",
                        dailyMode === "DAILY_CASEFILE"
                          ? "bg-vg-canvas/20 text-vg-canvas"
                          : "bg-vg-mint-bg text-vg-mint",
                      )}
                    >
                      Daily
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDailyMode("DAILY_IMPOSTER")}
                    aria-pressed={dailyMode === "DAILY_IMPOSTER"}
                    className={cn(
                      "px-3 py-1 rounded-md text-xs font-display font-bold transition cursor-pointer inline-flex items-center gap-1.5",
                      dailyMode === "DAILY_IMPOSTER"
                        ? "bg-vg-ink text-vg-canvas"
                        : "text-vg-ink-muted hover:text-vg-ink",
                    )}
                  >
                    <span>Imposter</span>
                    <span
                      className={cn(
                        "px-1 py-px rounded font-mono text-[9px] font-black uppercase",
                        dailyMode === "DAILY_IMPOSTER"
                          ? "bg-vg-canvas/20 text-vg-canvas"
                          : "bg-vg-mint-bg text-vg-mint",
                      )}
                    >
                      Daily
                    </span>
                  </button>
                </div>

                {dailyData?.dateKey && (
                  <span className="font-mono text-xs font-semibold text-vg-ink-muted tabular-nums">
                    {dailyData.dateKey} · UTC
                  </span>
                )}
              </div>

              <div className="board-tray overflow-hidden">
                {displayDailyRows.length === 0 ? (
                  <div className="p-10 sm:p-12 flex flex-col items-center justify-center text-center gap-4">
                    <div className="tile-well h-12 w-12 flex items-center justify-center text-vg-ink-muted border border-vg-line">
                      <Trophy className="h-6 w-6" />
                    </div>
                    <div className="space-y-1">
                      <p className="font-display text-base font-black text-vg-ink">
                        No ranked runs yet today
                      </p>
                      <p className="text-xs text-vg-ink-muted max-w-xs">
                        Finish a Solo puzzle signed in to claim #1.
                      </p>
                    </div>
                    <Link
                      href="/lobby?mode=solo"
                      className="token-btn-red px-5 py-2.5 text-xs font-display font-extrabold uppercase tracking-wider inline-flex items-center gap-2 hover:brightness-105 transition"
                    >
                      <span>Play Solo</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                ) : (
                  <div className="divide-y divide-vg-line/70">
                    <div className="hidden sm:grid sm:grid-cols-[44px_1fr_auto] items-center gap-3 px-4 py-2.5 bg-vg-surface-alt/50 text-[11px] font-display font-bold uppercase tracking-wider text-vg-ink-muted">
                      <span>Rank</span>
                      <span>Player</span>
                      <span className="text-right pr-1">Score</span>
                    </div>

                    {displayDailyRows.map(({ key, rank, entry, isGuestPreview }) => {
                      const isMe =
                        !isGuestPreview &&
                        !isAnonymous &&
                        entry.userId === currentUserId;
                      const attemptUnit =
                        dailyMode === "DAILY_CASEFILE"
                          ? entry.attemptsUsed === 1
                            ? "clue"
                            : "clues"
                          : entry.attemptsUsed === 1
                            ? "pick"
                            : "picks";

                      return (
                        <div
                          key={key}
                          className={cn(
                            "flex flex-col sm:grid sm:grid-cols-[44px_1fr_auto] sm:items-center gap-2.5 sm:gap-3 px-4 py-3 transition",
                            isGuestPreview
                              ? "bg-vg-brass/12 border-y border-dashed border-vg-brass/65"
                              : isMe
                                ? "bg-vg-accent/8"
                                : "hover:bg-vg-surface-alt/35",
                          )}
                        >
                          <div className="flex items-center gap-3 min-w-0 sm:contents">
                            {isGuestPreview ? (
                              <span className="h-7 w-7 rounded-md bg-vg-brass/20 border border-dashed border-vg-brass text-vg-brass font-mono text-xs font-black flex items-center justify-center shrink-0 tabular-nums">
                                {rank}
                              </span>
                            ) : (
                              <RankBadge rank={rank} />
                            )}

                            <div className="flex items-center gap-3 min-w-0 flex-1">
                              <div
                                className={cn(
                                  "relative h-10 w-10 rounded-lg overflow-hidden bg-[#1D1E20] border shrink-0",
                                  isGuestPreview
                                    ? "border-vg-brass"
                                    : "border-vg-card-border",
                                )}
                              >
                                <AgentPortrait
                                  src={getAvatarSrc(entry)}
                                  alt={entry.name}
                                  sizes="40px"
                                  className="object-cover object-top"
                                />
                              </div>

                              <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                                  <span className="font-display text-sm font-black text-vg-ink truncate">
                                    {entry.name}
                                  </span>
                                  {isGuestPreview && (
                                    <span className="px-1.5 py-0.5 rounded bg-vg-brass/20 border border-vg-brass/45 text-vg-brass text-[9px] font-display font-extrabold uppercase tracking-wide shrink-0">
                                      Preview · You
                                    </span>
                                  )}
                                  {isMe && (
                                    <span className="px-1.5 py-0.5 rounded-sm bg-vg-accent text-[#FAF7F0] text-[10px] font-display font-black uppercase shrink-0">
                                      You
                                    </span>
                                  )}
                                </div>
                                <p className="text-[11px] text-vg-ink-muted truncate">
                                  {isGuestPreview ? (
                                    <Link
                                      href="/signup"
                                      className="inline-flex items-center gap-1 text-vg-brass font-semibold hover:underline underline-offset-2"
                                    >
                                      <span>Sign in to claim this spot</span>
                                      <ArrowRight className="h-3 w-3" />
                                    </Link>
                                  ) : (
                                    <>
                                      {entry.attemptsUsed} {attemptUnit} ·{" "}
                                      {entry.status === "WON" ? "Solved" : "Missed"}
                                    </>
                                  )}
                                </p>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 pl-10 sm:pl-0 sm:justify-end flex-wrap">
                            <StatChip label="Score" value={entry.score} accent />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          ) : (
          <div className="board-tray overflow-hidden">
            {displayRows.length === 0 ? (
              <div className="p-10 sm:p-12 flex flex-col items-center justify-center text-center gap-4">
                <div className="tile-well h-12 w-12 flex items-center justify-center text-vg-ink-muted border border-vg-line">
                  <Trophy className="h-6 w-6" />
                </div>
                <div className="space-y-1">
                  <p className="font-display text-base font-black text-vg-ink">
                    No matches logged yet
                  </p>
                  <p className="text-xs text-vg-ink-muted max-w-xs">
                    Start a table in the lobby with a signed-in account to claim the top spot.
                  </p>
                </div>
                <Link
                  href="/lobby"
                  className="token-btn-red px-5 py-2.5 text-xs font-display font-extrabold uppercase tracking-wider inline-flex items-center gap-2 hover:brightness-105 transition"
                >
                  <Swords className="h-3.5 w-3.5" />
                  <span>Go to Lobby</span>
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-vg-line/70">
                <div className="hidden sm:grid sm:grid-cols-[44px_1fr_auto] items-center gap-3 px-4 py-2.5 bg-vg-surface-alt/50 text-[11px] font-display font-bold uppercase tracking-wider text-vg-ink-muted">
                  <span>Rank</span>
                  <span>Player</span>
                  <span className="text-right pr-1">
                    {activeTab === "regulars"
                      ? "Games · Wins · Split"
                      : activeTab === "guessAgent"
                        ? "1v1 Games · Wins"
                        : activeTab === "callouts"
                          ? "Callouts · IGL · Op Wins"
                          : "7d Games · Wins"}
                  </span>
                </div>

                {displayRows.map(({ key, rank, entry, isGuestPreview }) => {
                  const isMe = !isGuestPreview && entry.userId === currentUserId;
                  return (
                    <div
                      key={key}
                      className={cn(
                        "flex flex-col sm:grid sm:grid-cols-[44px_1fr_auto] sm:items-center gap-2.5 sm:gap-3 px-4 py-3 transition",
                        isGuestPreview
                          ? "bg-vg-brass/12 border-y border-dashed border-vg-brass/65"
                          : isMe
                            ? "bg-vg-accent/8"
                            : "hover:bg-vg-surface-alt/35",
                      )}
                    >
                      <div className="flex items-center gap-3 min-w-0 sm:contents">
                        {isGuestPreview ? (
                          <span className="h-7 w-7 rounded-md bg-vg-brass/20 border border-dashed border-vg-brass text-vg-brass font-mono text-xs font-black flex items-center justify-center shrink-0 tabular-nums">
                            {rank}
                          </span>
                        ) : (
                          <RankBadge rank={rank} />
                        )}

                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          <div
                            className={cn(
                              "relative h-10 w-10 rounded-lg overflow-hidden bg-[#1D1E20] border shrink-0",
                              isGuestPreview
                                ? "border-vg-brass"
                                : "border-vg-card-border",
                            )}
                          >
                            <AgentPortrait
                              src={getAvatarSrc(entry)}
                              alt={entry.name}
                              sizes="40px"
                              className="object-cover object-top"
                            />
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                              <span className="font-display text-sm font-black text-vg-ink truncate">
                                {entry.name}
                              </span>
                              {isGuestPreview && (
                                <span className="px-1.5 py-0.5 rounded bg-vg-brass/20 border border-vg-brass/45 text-vg-brass text-[9px] font-display font-extrabold uppercase tracking-wide shrink-0">
                                  Preview · You
                                </span>
                              )}
                              {isMe && (
                                <span className="px-1.5 py-0.5 rounded-sm bg-vg-accent text-[#FAF7F0] text-[10px] font-display font-black uppercase shrink-0">
                                  You
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-vg-ink-muted truncate">
                              {isGuestPreview ? (
                                <Link
                                  href="/signup"
                                  className="inline-flex items-center gap-1 text-vg-brass font-semibold hover:underline underline-offset-2"
                                >
                                  <span>Sign in to claim this spot</span>
                                  <ArrowRight className="h-3 w-3" />
                                </Link>
                              ) : (
                                <>
                                  @{entry.username}
                                  {entry.tagline ? ` · ${entry.tagline}` : ""}
                                </>
                              )}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 pl-10 sm:pl-0 sm:justify-end flex-wrap">
                        {renderTabStats(entry, standardTab)}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
          )}
        </section>
      </div>
    </div>
  );
}

function StatChip({
  label,
  value,
  accent = false,
}: {
  label: string;
  value: number;
  accent?: boolean;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs border tabular-nums",
        accent
          ? "bg-vg-canvas border-vg-line-strong text-vg-ink font-bold"
          : "bg-vg-canvas/60 border-vg-line text-vg-ink-soft font-semibold",
      )}
    >
      <span className="text-[10px] font-display uppercase tracking-wide text-vg-ink-muted">
        {label}
      </span>
      <span className="font-mono font-bold">{value}</span>
    </span>
  );
}
