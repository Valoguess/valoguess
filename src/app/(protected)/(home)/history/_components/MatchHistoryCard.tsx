"use client";

import Link from "next/link";
import {
  ChevronRight,
  Clock,
  Crown,
  Skull,
  Trophy,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { getAgentById } from "@/consts";
import { AgentPortrait } from "@/components/AgentPortrait";

export interface MatchHistoryPlayer {
  userId: string;
  name: string;
  image?: string | null;
  outcome?: "WIN" | "LOSS" | "DRAW" | null;
  placement?: number | null;
  score?: number | null;
  details: {
    secretAgent?: string;
    guess?: string;
    nosUsed?: number;
    guessesUsed?: number;
    team?: "ATTACK" | "DEFENSE";
    role?: "IGL" | "OPERATIVE";
    winnerTeam?: "ATTACK" | "DEFENSE";
    reason?: "ALL_FOUND" | "SPIKE" | "FORFEIT";
    [key: string]: unknown;
  };
}

export interface MatchHistorySummary {
  result?: string;
  winnerId?: string;
  winnerTeam?: "ATTACK" | "DEFENSE";
  reason?: "ALL_FOUND" | "SPIKE" | "FORFEIT";
  startingTeam?: "ATTACK" | "DEFENSE";
  attackRemaining?: number;
  defenseRemaining?: number;
  turnNumber?: number;
  [key: string]: unknown;
}

export interface MatchHistoryGame {
  id: string;
  mode: string;
  startedAt: string | null;
  endedAt: string | null;
  summary?: MatchHistorySummary;
  players: MatchHistoryPlayer[];
}

interface MatchHistoryCardProps {
  game: MatchHistoryGame;
  currentUserId?: string;
}

export function formatRelativeTime(dateString: string | null): string {
  if (!dateString) return "Recently";
  const date = new Date(dateString);
  const now = new Date();
  const diffSec = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diffSec < 60) return "Just now";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour}h ago`;
  const diffDay = Math.floor(diffHour / 24);
  if (diffDay < 7) return `${diffDay}d ago`;

  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

export function formatDuration(
  startedAt: string | null,
  endedAt: string | null,
): string {
  if (!startedAt || !endedAt) return "—";
  const start = new Date(startedAt).getTime();
  const end = new Date(endedAt).getTime();
  const diffSec = Math.max(0, Math.floor((end - start) / 1000));
  const mins = Math.floor(diffSec / 60);
  const secs = diffSec % 60;
  return `${mins}m ${secs.toString().padStart(2, "0")}s`;
}

export function formatCalloutsReason(reason?: string): string {
  switch (reason) {
    case "SPIKE":
      return "Spike hit";
    case "FORFEIT":
      return "Forfeit";
    case "ALL_FOUND":
    default:
      return "All found";
  }
}

function OutcomeBadge({ outcome }: { outcome: "WIN" | "LOSS" | "DRAW" }) {
  return (
    <span
      className={cn(
        "inline-flex items-center justify-center px-2.5 py-1 rounded-md font-display text-xs font-black uppercase tracking-wider min-w-[78px] shrink-0",
        outcome === "WIN"
          ? "bg-vg-mint-bg text-vg-mint border border-vg-mint/35"
          : outcome === "LOSS"
            ? "bg-vg-accent/12 text-vg-accent border border-vg-accent/35"
            : "bg-vg-surface-alt text-vg-ink-soft border border-vg-line",
      )}
    >
      {outcome === "WIN" ? "Victory" : outcome === "LOSS" ? "Defeat" : "Draw"}
    </span>
  );
}

function CalloutsMatchRow({ game, currentUserId }: MatchHistoryCardProps) {
  const myPlayer =
    (currentUserId
      ? game.players.find((p) => p.userId === currentUserId)
      : undefined) || game.players[0];

  const outcome = myPlayer?.outcome || "DRAW";
  const winnerTeam = game.summary?.winnerTeam || myPlayer?.details?.winnerTeam;
  const reason = game.summary?.reason || myPlayer?.details?.reason;
  const attackRemaining = game.summary?.attackRemaining;
  const defenseRemaining = game.summary?.defenseRemaining;
  const myTeam = myPlayer?.details?.team;
  const myRole = myPlayer?.details?.role;

  const durationStr = formatDuration(game.startedAt, game.endedAt);
  const relativeTime = formatRelativeTime(game.endedAt || game.startedAt);

  return (
    <Link
      href={`/history/${game.id}`}
      className={cn(
        "board-tray group p-3.5 sm:p-4 flex flex-col sm:grid sm:grid-cols-[176px_1fr_116px] sm:items-center gap-3 sm:gap-4 transition-all duration-150 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vg-accent",
        outcome === "WIN"
          ? "border-vg-mint/35 hover:border-vg-mint/70"
          : outcome === "LOSS"
            ? "border-vg-accent/30 hover:border-vg-accent/65"
            : "border-vg-line hover:border-vg-line-strong",
      )}
    >
      <div className="flex items-center justify-between sm:justify-start gap-2 min-w-0">
        <div className="flex flex-col items-start gap-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <OutcomeBadge outcome={outcome} />
            {myTeam && myRole && (
              <span
                className={cn(
                  "inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-display font-bold uppercase tracking-wide shrink-0",
                  myRole === "IGL"
                    ? "bg-[#E5A93C] text-[#1D1E20]"
                    : myTeam === "ATTACK"
                      ? "bg-vg-accent/12 text-vg-accent"
                      : "bg-vg-defense-bg text-vg-defense",
                )}
              >
                {myRole === "IGL" && <Crown className="h-2.5 w-2.5" />}
                {myRole === "IGL" ? "IGL" : "Op"}
              </span>
            )}
          </div>
          <span className="text-[11px] font-medium text-vg-ink-muted truncate">
            Callouts · {game.players.length}p
          </span>
        </div>

        <div className="flex sm:hidden items-center gap-2 text-xs font-mono text-vg-ink-muted shrink-0">
          <span>{relativeTime}</span>
          <ChevronRight className="h-4 w-4 text-vg-ink-muted group-hover:text-vg-ink transition" />
        </div>
      </div>

      <div className="w-full max-w-[440px] mx-auto grid grid-cols-[1fr_auto_1fr] items-center gap-3 min-w-0">
        <div className="flex items-center justify-end gap-2 min-w-0">
          <span className="inline-flex items-center gap-1.5 font-display text-sm font-black uppercase text-vg-accent">
            {winnerTeam === "ATTACK" && (
              <Trophy className="h-3.5 w-3.5 text-[#E5A93C] shrink-0" />
            )}
            Attack
          </span>
          {typeof attackRemaining === "number" && (
            <span className="font-mono text-xs font-bold min-w-[26px] text-center px-1.5 py-1 rounded-md bg-vg-accent/12 border border-vg-accent/30 text-vg-accent tabular-nums shrink-0">
              {attackRemaining}
            </span>
          )}
        </div>

        <span className="text-xs font-display font-bold text-vg-ink-muted text-center w-6 shrink-0">
          vs
        </span>

        <div className="flex items-center justify-start gap-2 min-w-0">
          {typeof defenseRemaining === "number" && (
            <span className="font-mono text-xs font-bold min-w-[26px] text-center px-1.5 py-1 rounded-md bg-vg-defense-bg border border-vg-defense/30 text-vg-defense tabular-nums shrink-0">
              {defenseRemaining}
            </span>
          )}
          <span className="inline-flex items-center gap-1.5 font-display text-sm font-black uppercase text-vg-defense">
            Defense
            {winnerTeam === "DEFENSE" && (
              <Trophy className="h-3.5 w-3.5 text-[#E5A93C] shrink-0" />
            )}
          </span>
        </div>

        <div className="col-span-3 flex justify-center -mt-1.5">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-vg-well border border-vg-line text-vg-ink-muted">
            {reason === "SPIKE" && (
              <Skull className="h-2.5 w-2.5 text-vg-accent" />
            )}
            {formatCalloutsReason(reason)}
          </span>
        </div>
      </div>

      <div className="hidden sm:flex items-center justify-end gap-3 shrink-0">
        <div className="text-right text-xs font-mono text-vg-ink-muted tabular-nums">
          <div className="flex items-center justify-end gap-1 text-vg-ink-soft">
            <Clock className="h-3 w-3" />
            <span>{durationStr}</span>
          </div>
          <div className="mt-0.5">{relativeTime}</div>
        </div>
        <ChevronRight className="h-4 w-4 text-vg-ink-muted group-hover:text-vg-ink group-hover:translate-x-0.5 transition" />
      </div>
    </Link>
  );
}

function ThirdWheelMatchRow({
  game,
  currentUserId,
}: MatchHistoryCardProps) {
  const myPlayer =
    (currentUserId
      ? game.players.find((p) => p.userId === currentUserId)
      : undefined) || game.players[0];
  const outcome = myPlayer?.outcome || "DRAW";
  const durationStr = formatDuration(game.startedAt, game.endedAt);
  const relativeTime = formatRelativeTime(game.endedAt || game.startedAt);
  const sortedPlayers = [...game.players].sort((a, b) => {
    const scoreA = typeof a.details?.score === "number" ? a.details.score : 0;
    const scoreB = typeof b.details?.score === "number" ? b.details.score : 0;
    return scoreB - scoreA;
  });

  return (
    <Link
      href={`/history/${game.id}`}
      className={cn(
        "board-tray group p-3.5 sm:p-4 flex flex-col sm:grid sm:grid-cols-[176px_1fr_116px] sm:items-center gap-3 sm:gap-4 transition-all duration-150 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vg-brass",
        outcome === "WIN"
          ? "border-vg-mint/35 hover:border-vg-mint/70"
          : outcome === "LOSS"
            ? "border-vg-accent/30 hover:border-vg-accent/65"
            : "border-vg-line hover:border-vg-line-strong",
      )}
    >
      <div className="flex items-center justify-between sm:justify-start gap-2 min-w-0">
        <div className="flex flex-col items-start gap-1 min-w-0">
          <OutcomeBadge outcome={outcome} />
          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-vg-ink-muted truncate">
            <span>Third Wheel · 3P</span>
            <span className="font-mono text-[9px] font-black uppercase px-1 py-px rounded bg-vg-brass/20 text-vg-brass">
              Beta
            </span>
          </span>
        </div>

        <div className="flex sm:hidden items-center gap-2 text-xs font-mono text-vg-ink-muted shrink-0">
          <span>{relativeTime}</span>
          <ChevronRight className="h-4 w-4 text-vg-ink-muted group-hover:text-vg-ink transition" />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2 min-w-0">
        {sortedPlayers.map((player) => {
          const score =
            typeof player.details?.score === "number"
              ? player.details.score
              : 0;
          const isMe = player.userId === currentUserId;
          return (
            <span
              key={player.userId}
              className={cn(
                "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs",
                isMe
                  ? "bg-vg-brass/15 border-vg-brass/50 text-vg-ink font-semibold"
                  : "bg-vg-well border-vg-line text-vg-ink-soft",
              )}
            >
              <span className="truncate max-w-[110px]">{player.name}</span>
              <span className="font-mono font-bold tabular-nums">{score}</span>
            </span>
          );
        })}
      </div>

      <div className="hidden sm:flex items-center justify-end gap-3 shrink-0">
        <div className="text-right text-xs font-mono text-vg-ink-muted tabular-nums">
          <div className="flex items-center justify-end gap-1 text-vg-ink-soft">
            <Clock className="h-3 w-3" />
            <span>{durationStr}</span>
          </div>
          <div className="mt-0.5">{relativeTime}</div>
        </div>
        <ChevronRight className="h-4 w-4 text-vg-ink-muted group-hover:text-vg-ink group-hover:translate-x-0.5 transition" />
      </div>
    </Link>
  );
}

export function MatchHistoryCard({
  game,
  currentUserId,
}: MatchHistoryCardProps) {
  if (game.mode === "CALLOUTS") {
    return <CalloutsMatchRow game={game} currentUserId={currentUserId} />;
  }
  if (game.mode === "THIRD_WHEEL") {
    return <ThirdWheelMatchRow game={game} currentUserId={currentUserId} />;
  }

  const myPlayer =
    (currentUserId
      ? game.players.find((p) => p.userId === currentUserId)
      : undefined) || game.players[0];

  const oppPlayer =
    game.players.find((p) => p.userId !== myPlayer?.userId) ||
    (game.players.length > 1 ? game.players[1] : undefined);

  const outcome = myPlayer?.outcome || "DRAW";
  const myAgent = getAgentById(myPlayer?.details?.secretAgent);
  const oppAgent = getAgentById(oppPlayer?.details?.secretAgent);
  const durationStr = formatDuration(game.startedAt, game.endedAt);
  const relativeTime = formatRelativeTime(game.endedAt || game.startedAt);

  return (
    <Link
      href={`/history/${game.id}`}
      className={cn(
        "board-tray group p-3.5 sm:p-4 flex flex-col sm:grid sm:grid-cols-[176px_1fr_116px] sm:items-center gap-3 sm:gap-4 transition-all duration-150 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vg-accent",
        outcome === "WIN"
          ? "border-vg-mint/35 hover:border-vg-mint/70"
          : outcome === "LOSS"
            ? "border-vg-accent/30 hover:border-vg-accent/65"
            : "border-vg-line hover:border-vg-line-strong",
      )}
    >
      <div className="flex items-center justify-between sm:justify-start gap-2 min-w-0">
        <div className="flex flex-col items-start gap-1 min-w-0">
          <OutcomeBadge outcome={outcome} />
          <span className="text-[11px] font-medium text-vg-ink-muted truncate">
            Guess the Agent · 1v1
          </span>
        </div>

        <div className="flex sm:hidden items-center gap-2 text-xs font-mono text-vg-ink-muted shrink-0">
          <span>{relativeTime}</span>
          <ChevronRight className="h-4 w-4 text-vg-ink-muted group-hover:text-vg-ink transition" />
        </div>
      </div>

      <div className="w-full max-w-[440px] mx-auto grid grid-cols-[1fr_auto_1fr] items-center gap-3 min-w-0">
        <div className="flex items-center justify-end gap-2.5 min-w-0">
          <div className="min-w-0 text-right">
            <div className="text-[11px] font-medium text-vg-ink-muted leading-tight truncate">
              You
            </div>
            <div className="font-display text-sm font-black text-vg-ink truncate leading-tight">
              {myAgent.name}
            </div>
          </div>
          <div className="relative h-10 w-10 rounded-lg overflow-hidden border border-vg-card-border bg-[#1D1E20] shrink-0">
            <AgentPortrait
              src={myAgent.iconPath}
              alt={myAgent.name}
              sizes="40px"
              className="object-cover object-top"
            />
          </div>
        </div>

        <span className="text-xs font-display font-bold text-vg-ink-muted text-center w-6 shrink-0">
          vs
        </span>

        <div className="flex items-center justify-start gap-2.5 min-w-0">
          <div className="relative h-10 w-10 rounded-lg overflow-hidden border border-vg-card-border bg-[#1D1E20] shrink-0">
            <AgentPortrait
              src={oppAgent.iconPath}
              alt={oppAgent.name}
              sizes="40px"
              className="object-cover object-top"
            />
          </div>
          <div className="min-w-0 text-left">
            <div className="text-[11px] font-medium text-vg-ink-muted truncate leading-tight">
              {oppPlayer?.name || "Rival"}
            </div>
            <div className="font-display text-sm font-black text-vg-ink truncate leading-tight">
              {oppAgent.name}
            </div>
          </div>
        </div>
      </div>

      <div className="hidden sm:flex items-center justify-end gap-3 shrink-0">
        <div className="text-right text-xs font-mono text-vg-ink-muted tabular-nums">
          <div className="flex items-center justify-end gap-1 text-vg-ink-soft">
            <Clock className="h-3 w-3" />
            <span>{durationStr}</span>
          </div>
          <div className="mt-0.5">{relativeTime}</div>
        </div>
        <ChevronRight className="h-4 w-4 text-vg-ink-muted group-hover:text-vg-ink group-hover:translate-x-0.5 transition" />
      </div>
    </Link>
  );
}
