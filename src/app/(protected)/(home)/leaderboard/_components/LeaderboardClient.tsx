"use client";

import { useState } from "react";
import Link from "next/link";
import {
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
import { cn } from "@/lib/utils";
import type {
  LeaderboardData,
  LeaderboardEntry,
  LeaderboardSpotlight,
} from "@/services/leaderboard";

type TabId = "regulars" | "guessAgent" | "callouts" | "weekly";

interface LeaderboardClientProps {
  data: LeaderboardData;
  currentUserId?: string;
  isAnonymous: boolean;
}

const TABS: { id: TabId; label: string }[] = [
  { id: "regulars", label: "Table Regulars" },
  { id: "guessAgent", label: "Guess the Agent" },
  { id: "callouts", label: "Callouts" },
  { id: "weekly", label: "This Week" },
];

function getAvatarSrc(entry: LeaderboardEntry): string {
  if (entry.image && (entry.image.startsWith("https://") || entry.image.startsWith("/"))) {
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

export function LeaderboardClient({
  data,
  currentUserId,
  isAnonymous,
}: LeaderboardClientProps) {
  const [activeTab, setActiveTab] = useState<TabId>("regulars");

  const rows =
    activeTab === "regulars"
      ? data.regulars
      : activeTab === "guessAgent"
        ? data.guessAgent
        : activeTab === "callouts"
          ? data.callouts
          : data.weekly;

  const myRankIndex =
    currentUserId && !isAnonymous
      ? rows.findIndex((entry) => entry.userId === currentUserId)
      : -1;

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
            <span className="font-mono tabular-nums">{data.totalTrackedPlayers}</span>
            <span>{data.totalTrackedPlayers === 1 ? "player" : "players"} on the board</span>
          </div>
        </header>

        {isAnonymous && (
          <div className="board-tray p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-[#E5A93C]/50">
            <div className="min-w-0">
              <p className="font-display text-sm font-black text-vg-ink">
                Playing as Guest
              </p>
              <p className="text-xs text-vg-ink-muted mt-0.5">
                Incognito and guest sessions stay off the board. Sign in to save your matches and claim a spot.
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
        )}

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
                {myRankIndex >= 0 ? (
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

          <div className="board-tray overflow-hidden">
            {rows.length === 0 ? (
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

                {rows.map((entry, idx) => {
                  const isMe = entry.userId === currentUserId;
                  return (
                    <div
                      key={entry.userId}
                      className={cn(
                        "flex flex-col sm:grid sm:grid-cols-[44px_1fr_auto] sm:items-center gap-2.5 sm:gap-3 px-4 py-3 transition",
                        isMe ? "bg-vg-accent/8" : "hover:bg-vg-surface-alt/35",
                      )}
                    >
                      <div className="flex items-center gap-3 min-w-0 sm:contents">
                        <RankBadge rank={idx + 1} />

                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          <div className="relative h-10 w-10 rounded-lg overflow-hidden bg-[#1D1E20] border border-vg-card-border shrink-0">
                            <AgentPortrait
                              src={getAvatarSrc(entry)}
                              alt={entry.name}
                              sizes="40px"
                              className="object-cover object-top"
                            />
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <span className="font-display text-sm font-black text-vg-ink truncate">
                                {entry.name}
                              </span>
                              {isMe && (
                                <span className="px-1.5 py-0.5 rounded-sm bg-vg-accent text-[#FAF7F0] text-[10px] font-display font-black uppercase shrink-0">
                                  You
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-vg-ink-muted truncate">
                              @{entry.username}
                              {entry.tagline ? ` · ${entry.tagline}` : ""}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 pl-10 sm:pl-0 sm:justify-end flex-wrap">
                        {activeTab === "regulars" && (
                          <>
                            <StatChip label="Games" value={entry.totalGames} accent />
                            <StatChip label="Wins" value={entry.totalWins} />
                            <span className="text-[11px] font-mono text-vg-ink-muted tabular-nums">
                              {entry.guessAgentGames} 1v1 · {entry.calloutsGames} CO
                            </span>
                          </>
                        )}

                        {activeTab === "guessAgent" && (
                          <>
                            <StatChip label="Games" value={entry.guessAgentGames} accent />
                            <StatChip label="Wins" value={entry.guessAgentWins} />
                          </>
                        )}

                        {activeTab === "callouts" && (
                          <>
                            <StatChip label="Games" value={entry.calloutsGames} accent />
                            <StatChip label="IGL" value={entry.iglWins} />
                            <StatChip label="Op" value={entry.operativeWins} />
                          </>
                        )}

                        {activeTab === "weekly" && (
                          <>
                            <StatChip label="7d Games" value={entry.weeklyGames} accent />
                            <StatChip label="Wins" value={entry.weeklyWins} />
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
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
