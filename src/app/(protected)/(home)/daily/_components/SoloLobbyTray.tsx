"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  Flame,
  HelpCircle,
  Loader2,
  RotateCcw,
  Trophy,
  UserPlus,
  Users,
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
import { AgentPortrait } from "@/components/AgentPortrait";
import { cn } from "@/lib/utils";
import { CountdownText } from "./CountdownText";
import { SoloRankBadge } from "./SoloRankBadge";

const CASEFILE_PREVIEW = [
  { id: "jett", name: "Jett", out: false },
  { id: "omen", name: "Omen", out: true },
  { id: "sova", name: "Sova", out: false },
  { id: "clove", name: "Clove", out: true },
];

const IMPOSTER_PREVIEW = [
  { id: "viper", name: "Viper", suspect: false },
  { id: "brimstone", name: "Brimstone", suspect: false },
  { id: "omen", name: "Omen", suspect: false },
  { id: "jett", name: "Jett", suspect: true },
];

function getCasefileStatusPill(status: SoloAttemptStatus, totalPlayed: number) {
  if (status === "WON") {
    return {
      label: "Solved",
      className: "bg-[#147555] text-[#FAF7F0]",
    };
  }
  if (status === "LOST") {
    return {
      label: "Missed",
      className: "bg-vg-accent text-[#FAF7F0]",
    };
  }
  return {
    label: totalPlayed > 0 ? "In progress" : "Ready",
    className: "bg-vg-surface-alt border border-vg-line text-vg-ink-soft",
  };
}

function getImposterStatusPill(status: SoloAttemptStatus, totalPlayed: number) {
  if (status === "WON") {
    return {
      label: "Cleared",
      className: "bg-[#147555] text-[#FAF7F0]",
    };
  }
  if (status === "LOST") {
    return {
      label: "Out of hearts",
      className: "bg-vg-accent text-[#FAF7F0]",
    };
  }
  return {
    label: totalPlayed > 0 ? "In progress" : "Ready",
    className: "bg-vg-surface-alt border border-vg-line text-vg-ink-soft",
  };
}

export function SoloLobbyTray() {
  const [hub, setHub] = useState<SoloDailyHub | null>(null);
  const [isLoadingHub, setIsLoadingHub] = useState(true);
  const [hubError, setHubError] = useState<string | null>(null);

  const [lbMode, setLbMode] = useState<SoloMode>("DAILY_CASEFILE");
  const [leaderboard, setLeaderboard] = useState<SoloLeaderboardEntry[]>([]);
  const [isLoadingLb, setIsLoadingLb] = useState(true);
  const [lbError, setLbError] = useState<string | null>(null);

  const loadHub = useCallback(async () => {
    setIsLoadingHub(true);
    setHubError(null);
    const res = await getDailySoloHubAction();
    if (!res.success || !res.data) {
      setHubError(res.error || "Could not load today's solo challenges.");
      setIsLoadingHub(false);
      return;
    }
    setHub(res.data);
    setIsLoadingHub(false);
  }, []);

  const loadLeaderboard = useCallback(async (mode: SoloMode) => {
    setIsLoadingLb(true);
    setLbError(null);
    const res = await getDailyLeaderboardAction(mode);
    if (!res.success || !res.entries) {
      setLbError(res.error || "Could not load today's leaderboard.");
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
    void loadLeaderboard(lbMode);
  }, [lbMode, loadLeaderboard]);

  if (isLoadingHub) {
    return (
      <div className="w-full max-w-4xl mx-auto flex flex-col gap-4 py-2">
        <div className="flex items-center justify-between gap-3 px-1">
          <div className="h-9 w-48 rounded-lg bg-vg-surface border border-vg-line animate-pulse" />
          <div className="h-8 w-36 rounded-full bg-vg-surface border border-vg-line animate-pulse" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="h-72 rounded-2xl bg-vg-surface border border-vg-line animate-pulse" />
          <div className="h-72 rounded-2xl bg-vg-surface border border-vg-line animate-pulse" />
        </div>
        <div className="h-48 rounded-2xl bg-vg-surface border border-vg-line animate-pulse" />
      </div>
    );
  }

  if (hubError || !hub) {
    return (
      <div className="w-full max-w-xl mx-auto py-8">
        <div className="board-tray p-6 flex flex-col items-center text-center gap-3">
          <h1 className="font-display text-xl font-black text-vg-ink">
            Daily Solo unavailable
          </h1>
          <p className="text-sm text-vg-ink-muted">
            {hubError || "Something went wrong while fetching today's puzzles."}
          </p>
          <button
            type="button"
            onClick={() => void loadHub()}
            className="token-btn-red px-4 py-2 text-xs font-display font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Try again</span>
          </button>
        </div>
      </div>
    );
  }

  const casefilePill = getCasefileStatusPill(
    hub.casefile.status,
    hub.casefile.streak.totalPlayed,
  );
  const imposterPill = getImposterStatusPill(
    hub.imposter.status,
    hub.imposter.streak.totalPlayed,
  );

  const casefileFinished = hub.casefile.status !== "IN_PROGRESS";
  const imposterFinished = hub.imposter.status !== "IN_PROGRESS";

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col gap-4 py-2 select-none">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2.5 px-1">
        <div className="flex flex-col gap-1">
          <h1 className="font-display text-2xl sm:text-3xl font-black tracking-tight text-vg-ink leading-tight">
            Daily Solo
          </h1>
          <p className="text-sm text-vg-ink-muted max-w-[58ch]">
            Two bite-sized daily VALORANT puzzles to play while waiting for your squad.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-vg-surface border border-vg-line text-xs font-semibold text-vg-ink-soft self-start sm:self-auto shrink-0 shadow-[0_1px_0_var(--vg-edge)]">
          <Clock className="h-3.5 w-3.5 text-vg-brass shrink-0" />
          <span>Resets in</span>
          <CountdownText targetIso={hub.nextResetAt} className="text-vg-ink font-bold" />
        </div>
      </div>

      {hub.isAnonymous && (
        <div className="board-tray px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-vg-brass/45">
          <p className="text-xs sm:text-sm text-vg-ink-soft">
            Playing as guest — your streaks save when you create an account.
          </p>
          <Link
            href="/register"
            className="token-btn-surface px-3 py-1.5 text-xs font-display font-bold inline-flex items-center gap-1.5 self-start sm:self-auto shrink-0 hover:bg-vg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vg-accent"
          >
            <UserPlus className="h-3.5 w-3.5 text-vg-mint" />
            <span>Create account</span>
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <section className="board-tray p-4 sm:p-5 flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-3">
            <div className="flex items-start justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-display text-xl font-black tracking-tight text-vg-ink">
                  Daily Casefile
                </h2>
                <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-vg-well border border-vg-line text-vg-ink-muted tabular-nums">
                  #{hub.casefile.puzzleNumber}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <span
                  className={cn(
                    "px-2.5 py-0.5 rounded-full text-[11px] font-display font-extrabold whitespace-nowrap",
                    casefilePill.className,
                  )}
                >
                  {casefilePill.label}
                </span>
                {casefileFinished && (
                  <SoloRankBadge tier={hub.casefile.rankTier} />
                )}
              </div>
            </div>

            <div className="tile-well p-2.5 border border-vg-line grid grid-cols-4 gap-2">
              {CASEFILE_PREVIEW.map((agent) => (
                <div
                  key={agent.id}
                  className="rounded-lg overflow-hidden border border-vg-card-border bg-vg-card-frame flex flex-col shadow-[0_2px_0_var(--vg-card-edge)]"
                >
                  <div className="relative aspect-[4/5] w-full bg-[#1D1E20] overflow-hidden">
                    <AgentPortrait
                      src={`/agents/icon/${agent.id}.webp`}
                      alt={agent.name}
                      sizes="110px"
                      className={
                        agent.out
                          ? "object-cover object-top grayscale opacity-35"
                          : "object-cover object-top"
                      }
                    />
                    {agent.out && (
                      <div className="absolute inset-0 bg-[#1D1E20]/35 flex items-center justify-center">
                        <span className="animate-stamp-in px-1.5 py-0.5 border-2 border-[#E8454E] bg-vg-card-frame/95 text-[#E8454E] font-display text-[9px] font-black tracking-widest uppercase rounded-sm">
                          OUT
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="px-1 py-1 text-center border-t border-vg-card-border/70">
                    <span
                      className={cn(
                        "text-[10px] font-bold text-vg-card-ink block truncate leading-none",
                        agent.out && "line-through opacity-60",
                      )}
                    >
                      {agent.name}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <p className="text-sm text-vg-ink-soft leading-relaxed">
              Ask up to 4 yes/no clues from today&apos;s 16-card deck, then lock in 1 final guess.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2 text-xs text-vg-ink-muted pt-2.5 border-t border-vg-line">
              <span className="inline-flex items-center gap-1.5 font-semibold text-vg-ink-soft">
                <Flame className="h-3.5 w-3.5 text-vg-accent shrink-0" />
                <span className="font-mono tabular-nums">
                  {hub.casefile.streak.currentStreak}d
                </span>
                <span>streak</span>
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Users className="h-3.5 w-3.5 text-vg-mint shrink-0" />
                <span className="font-mono tabular-nums">
                  {hub.casefile.community.solveRatePct}%
                </span>
                <span>
                  solved ({hub.casefile.community.totalPlayers} played)
                </span>
              </span>
            </div>

            <Link
              href="/daily/casefile"
              className={cn(
                "w-full h-11 font-display text-sm font-extrabold inline-flex items-center justify-center gap-2 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vg-accent",
                casefileFinished
                  ? "token-btn-surface hover:bg-vg-surface"
                  : "token-btn-red hover:bg-vg-accent-hover",
              )}
            >
              <span>
                {casefileFinished
                  ? "View Today's Result"
                  : hub.casefile.streak.totalPlayed > 0
                    ? "Open Casefile"
                    : "Open Casefile"}
              </span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>

        <section className="board-tray p-4 sm:p-5 flex flex-col justify-between gap-4">
          <div className="flex flex-col gap-3">
            <div className="flex items-start justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-display text-xl font-black tracking-tight text-vg-ink">
                  Daily Imposter
                </h2>
                <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-vg-well border border-vg-line text-vg-ink-muted tabular-nums">
                  #{hub.imposter.puzzleNumber}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <span
                  className={cn(
                    "px-2.5 py-0.5 rounded-full text-[11px] font-display font-extrabold whitespace-nowrap",
                    imposterPill.className,
                  )}
                >
                  {imposterPill.label}
                </span>
                {imposterFinished && (
                  <SoloRankBadge tier={hub.imposter.rankTier} />
                )}
              </div>
            </div>

            <div className="tile-well p-2.5 border border-vg-line grid grid-cols-4 gap-2">
              {IMPOSTER_PREVIEW.map((agent) => (
                <div
                  key={agent.id}
                  className={cn(
                    "rounded-lg overflow-hidden bg-vg-card-frame flex flex-col shadow-[0_2px_0_var(--vg-card-edge)]",
                    agent.suspect
                      ? "ring-2 ring-vg-brass border border-vg-brass"
                      : "border border-vg-mint/55",
                  )}
                >
                  <div className="relative aspect-[4/5] w-full bg-[#1D1E20] overflow-hidden">
                    <AgentPortrait
                      src={`/agents/icon/${agent.id}.webp`}
                      alt={agent.name}
                      sizes="110px"
                      className="object-cover object-top"
                    />
                    {agent.suspect && (
                      <div className="absolute top-1 right-1 h-5 w-5 rounded-full bg-vg-brass text-[#1D1E20] flex items-center justify-center shadow-sm">
                        <HelpCircle className="h-3.5 w-3.5 stroke-[2.5]" />
                      </div>
                    )}
                  </div>
                  <div className="px-1 py-1 text-center border-t border-vg-card-border/70">
                    <span className="text-[10px] font-bold text-vg-card-ink block truncate leading-none">
                      {agent.name}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <p className="text-sm text-vg-ink-soft leading-relaxed">
              5 escalating rounds, 2 hearts. Find the 1 agent who breaks the hidden trait.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2 text-xs text-vg-ink-muted pt-2.5 border-t border-vg-line">
              <span className="inline-flex items-center gap-1.5 font-semibold text-vg-ink-soft">
                <Flame className="h-3.5 w-3.5 text-vg-brass shrink-0" />
                <span className="font-mono tabular-nums">
                  {hub.imposter.streak.currentStreak}d
                </span>
                <span>streak</span>
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Users className="h-3.5 w-3.5 text-vg-defense shrink-0" />
                <span className="font-mono tabular-nums">
                  {hub.imposter.community.solveRatePct}%
                </span>
                <span>
                  cleared ({hub.imposter.community.totalPlayers} played)
                </span>
              </span>
            </div>

            <Link
              href="/daily/imposter"
              className={cn(
                "w-full h-11 font-display text-sm font-extrabold inline-flex items-center justify-center gap-2 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vg-accent",
                imposterFinished
                  ? "token-btn-surface hover:bg-vg-surface"
                  : "token-btn-red hover:bg-vg-accent-hover",
              )}
            >
              <span>
                {imposterFinished ? "View Today's Result" : "Start Sprint"}
              </span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </div>

      <section className="board-tray p-4 sm:p-5 flex flex-col gap-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-2.5 border-b border-vg-line">
          <div className="flex items-center gap-2">
            <Trophy className="h-4 w-4 text-vg-brass shrink-0" />
            <h2 className="font-display text-base font-black tracking-tight text-vg-ink">
              Today&apos;s Leaderboard
            </h2>
          </div>

          <div className="inline-flex p-1 rounded-xl bg-vg-well border border-vg-line gap-1 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setLbMode("DAILY_CASEFILE")}
              aria-pressed={lbMode === "DAILY_CASEFILE"}
              className={cn(
                "px-3 py-1 rounded-lg text-xs font-display font-bold transition cursor-pointer",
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
                "px-3 py-1 rounded-lg text-xs font-display font-bold transition cursor-pointer",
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
          <p className="py-6 text-center text-sm text-vg-ink-muted">
            No ranked runs yet today. Finish a daily puzzle signed in to claim #1.
          </p>
        ) : (
          <div className="divide-y divide-vg-line max-h-[340px] overflow-y-auto">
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
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={cn(
                        "w-7 font-mono text-xs font-black tabular-nums shrink-0",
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

                  <span className="font-mono text-sm font-black text-vg-ink tabular-nums shrink-0">
                    {entry.score} pts
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
