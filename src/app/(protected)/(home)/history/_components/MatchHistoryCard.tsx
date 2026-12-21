"use client";

import { useState } from "react";
import Image from "next/image";
import { ChevronDown, Swords, Trophy, Clock, Calendar, Crown, Bomb, Shield, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import { getAgentById } from "@/consts";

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
    [key: string]: any;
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
  [key: string]: any;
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

function formatRelativeTime(dateString: string | null): string {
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

function formatDuration(startedAt: string | null, endedAt: string | null): string {
  if (!startedAt || !endedAt) return "—";
  const start = new Date(startedAt).getTime();
  const end = new Date(endedAt).getTime();
  const diffSec = Math.max(0, Math.floor((end - start) / 1000));
  const mins = Math.floor(diffSec / 60);
  const secs = diffSec % 60;
  return `${mins}m ${secs.toString().padStart(2, "0")}s`;
}

function formatCalloutsReason(reason?: string): string {
  switch (reason) {
    case "SPIKE":
      return "SPIKE HIT";
    case "FORFEIT":
      return "FORFEIT";
    case "ALL_FOUND":
    default:
      return "ALL FOUND";
  }
}

function CalloutsMatchHistoryCard({ game, currentUserId }: MatchHistoryCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const myPlayer =
    (currentUserId ? game.players.find((p) => p.userId === currentUserId) : undefined) ||
    game.players[0];

  const outcome = myPlayer?.outcome || "DRAW";
  const isVictory = outcome === "WIN";
  const isDefeat = outcome === "LOSS";

  const winnerTeam = game.summary?.winnerTeam || myPlayer?.details?.winnerTeam;
  const reason = game.summary?.reason || myPlayer?.details?.reason;
  const attackRemaining = game.summary?.attackRemaining;
  const defenseRemaining = game.summary?.defenseRemaining;
  const turnNumber = game.summary?.turnNumber;

  const attackPlayers = game.players.filter((p) => p.details?.team === "ATTACK");
  const defensePlayers = game.players.filter((p) => p.details?.team === "DEFENSE");

  const durationStr = formatDuration(game.startedAt, game.endedAt);
  const relativeTime = formatRelativeTime(game.endedAt || game.startedAt);
  const myTeam = myPlayer?.details?.team;
  const myRole = myPlayer?.details?.role;

  return (
    <div
      className={cn(
        "relative rounded-sm border transition-all duration-150 overflow-hidden bg-vg-surface/95 backdrop-blur-md shadow-xs",
        isVictory
          ? "border-vg-mint/40 hover:border-vg-mint/70"
          : isDefeat
          ? "border-vg-accent/35 hover:border-vg-accent/60"
          : "border-vg-line hover:border-vg-line-strong/40"
      )}
    >
      <div
        className={cn(
          "absolute top-0 left-0 bottom-0 w-1",
          isVictory ? "bg-vg-mint" : isDefeat ? "bg-vg-accent" : "bg-vg-line-strong"
        )}
      />

      <div
        role="button"
        tabIndex={0}
        aria-expanded={isExpanded}
        onClick={() => setIsExpanded((prev) => !prev)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setIsExpanded((prev) => !prev);
          }
        }}
        className="p-3.5 sm:p-4 pl-4.5 sm:pl-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 sm:gap-4 cursor-pointer select-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-vg-line-strong"
      >
        <div className="flex items-center gap-3 sm:gap-4 w-full md:w-auto justify-between md:justify-start">
          <div className="flex flex-col min-w-[80px] sm:min-w-[90px]">
            <span
              className={cn(
                "font-valorant text-lg sm:text-xl tracking-wider leading-none",
                isVictory ? "text-vg-mint" : isDefeat ? "text-vg-accent" : "text-vg-ink-soft"
              )}
            >
              {isVictory ? "VICTORY" : isDefeat ? "DEFEAT" : "DRAW"}
            </span>
            <span className="text-xs font-mono text-vg-ink-muted uppercase tracking-widest mt-1">
              CALLOUTS
            </span>
          </div>

          <div className="h-8 w-px bg-vg-line hidden sm:block" />

          <div className="flex flex-col text-right sm:text-left text-xs">
            <span className="text-vg-ink font-mono text-xs flex items-center justify-end sm:justify-start gap-1.5">
              <Clock className="h-3.5 w-3.5 text-vg-ink-muted" />
              {durationStr}
            </span>
            <span className="text-xs text-vg-ink-muted font-mono mt-0.5 flex items-center justify-end sm:justify-start gap-1.5">
              <Calendar className="h-3 w-3 text-vg-ink-muted" />
              {relativeTime}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-center gap-3 sm:gap-5 self-center md:self-auto w-full md:w-auto">
          <div className="flex items-center gap-2">
            <div className="flex flex-col text-right">
              <span className="font-display font-black text-xs sm:text-sm uppercase tracking-wider text-vg-accent flex items-center justify-end gap-1">
                {winnerTeam === "ATTACK" && <Trophy className="h-3.5 w-3.5 text-amber-500" />}
                ATTACK
              </span>
              <span className="text-xs font-mono text-vg-ink-muted">
                {attackPlayers.length} players
              </span>
            </div>
            {typeof attackRemaining === "number" && (
              <div className="h-9 min-w-[36px] px-2 rounded-sm border border-vg-accent/40 bg-vg-accent/10 flex items-center justify-center font-mono font-bold text-sm text-vg-accent tabular-nums">
                {attackRemaining}
              </div>
            )}
          </div>

          <div className="w-6 h-6 rotate-45 border border-vg-line bg-vg-surface-alt flex items-center justify-center shrink-0">
            <span className="-rotate-45 font-valorant text-[10px] text-vg-ink-soft tracking-tighter">
              VS
            </span>
          </div>

          <div className="flex items-center gap-2">
            {typeof defenseRemaining === "number" && (
              <div className="h-9 min-w-[36px] px-2 rounded-sm border border-vg-defense/40 bg-vg-defense-bg flex items-center justify-center font-mono font-bold text-sm text-vg-defense tabular-nums">
                {defenseRemaining}
              </div>
            )}
            <div className="flex flex-col text-left">
              <span className="font-display font-black text-xs sm:text-sm uppercase tracking-wider text-vg-defense flex items-center gap-1">
                DEFENSE
                {winnerTeam === "DEFENSE" && <Trophy className="h-3.5 w-3.5 text-amber-500" />}
              </span>
              <span className="text-xs font-mono text-vg-ink-muted">
                {defensePlayers.length} players
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between md:justify-end w-full md:w-auto gap-2.5">
          <div className="flex items-center flex-wrap gap-1.5 text-xs font-mono">
            {myTeam && myRole && (
              <span
                className={cn(
                  "px-2 py-1 rounded-sm border font-bold uppercase tracking-wider",
                  myRole === "IGL"
                    ? "bg-[#E5A93C] text-[#1D1E20] border-[#E5A93C]"
                    : myTeam === "ATTACK"
                    ? "bg-vg-accent/10 text-vg-accent border-vg-accent/40"
                    : "bg-vg-defense-bg text-vg-defense border-vg-defense/40"
                )}
              >
                {myRole}
              </span>
            )}
            <div className="px-2.5 py-1 rounded-sm bg-vg-surface-alt border border-vg-line text-vg-ink-soft flex items-center gap-1.5">
              {reason === "SPIKE" && <Bomb className="h-3 w-3 text-vg-accent" />}
              <span className="text-vg-ink font-bold">{formatCalloutsReason(reason)}</span>
            </div>
            {typeof turnNumber === "number" && (
              <div className="px-2 py-1 rounded-sm bg-vg-surface-alt border border-vg-line text-vg-ink-soft tabular-nums">
                <span className="text-vg-ink-muted mr-1">T</span>
                <span className="text-vg-ink font-bold">{turnNumber}</span>
              </div>
            )}
          </div>

          <div
            className={cn(
              "p-1.5 rounded-sm bg-vg-surface-alt border border-vg-line text-vg-ink-soft transition-transform duration-150",
              isExpanded && "rotate-180 text-vg-ink"
            )}
          >
            <ChevronDown className="h-4 w-4" />
          </div>
        </div>
      </div>

      {isExpanded && (
        <div className="border-t border-vg-line bg-vg-canvas/70 p-4 sm:p-5 pl-5 sm:pl-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Swords className="h-3.5 w-3.5 text-vg-accent" />
                  <span className="font-valorant text-xs tracking-wider text-vg-accent">
                    ATTACK
                  </span>
                </div>
                {winnerTeam === "ATTACK" && (
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-sm bg-vg-mint/15 text-vg-mint border border-vg-mint/40">
                    Winner
                  </span>
                )}
              </div>
              <div className="p-3 rounded-sm border border-vg-line bg-vg-surface space-y-2 text-xs">
                {attackPlayers.length === 0 ? (
                  <span className="text-vg-ink-muted font-mono">No players recorded</span>
                ) : (
                  attackPlayers.map((player) => {
                    const isMe = currentUserId ? player.userId === currentUserId : false;
                    return (
                      <div key={player.userId} className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-vg-ink font-display font-bold uppercase truncate">
                            {player.name}
                          </span>
                          {isMe && (
                            <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-sm bg-vg-accent text-white shrink-0">
                              YOU
                            </span>
                          )}
                        </div>
                        <span
                          className={cn(
                            "text-[10px] font-mono font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-sm flex items-center gap-1 shrink-0",
                            player.details?.role === "IGL"
                              ? "bg-[#E5A93C] text-[#1D1E20]"
                              : "bg-vg-surface-alt text-vg-ink-muted border border-vg-line"
                          )}
                        >
                          {player.details?.role === "IGL" && <Crown className="h-2.5 w-2.5" />}
                          {player.details?.role || "OPERATIVE"}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Shield className="h-3.5 w-3.5 text-vg-defense" />
                  <span className="font-valorant text-xs tracking-wider text-vg-defense">
                    DEFENSE
                  </span>
                </div>
                {winnerTeam === "DEFENSE" && (
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-sm bg-vg-mint/15 text-vg-mint border border-vg-mint/40">
                    Winner
                  </span>
                )}
              </div>
              <div className="p-3 rounded-sm border border-vg-line bg-vg-surface space-y-2 text-xs">
                {defensePlayers.length === 0 ? (
                  <span className="text-vg-ink-muted font-mono">No players recorded</span>
                ) : (
                  defensePlayers.map((player) => {
                    const isMe = currentUserId ? player.userId === currentUserId : false;
                    return (
                      <div key={player.userId} className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-vg-ink font-display font-bold uppercase truncate">
                            {player.name}
                          </span>
                          {isMe && (
                            <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-sm bg-vg-accent text-white shrink-0">
                              YOU
                            </span>
                          )}
                        </div>
                        <span
                          className={cn(
                            "text-[10px] font-mono font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-sm flex items-center gap-1 shrink-0",
                            player.details?.role === "IGL"
                              ? "bg-[#E5A93C] text-[#1D1E20]"
                              : "bg-vg-surface-alt text-vg-ink-muted border border-vg-line"
                          )}
                        >
                          {player.details?.role === "IGL" && <Crown className="h-2.5 w-2.5" />}
                          {player.details?.role || "OPERATIVE"}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-3 text-xs font-mono text-vg-ink-muted">
            <span className="flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5" />
              {game.players.length} players
            </span>
            {game.summary?.startingTeam && (
              <span>Started: {game.summary.startingTeam}</span>
            )}
            <span>Finish: {formatCalloutsReason(reason)}</span>
          </div>
        </div>
      )}
    </div>
  );
}

export function MatchHistoryCard({ game, currentUserId }: MatchHistoryCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  if (game.mode === "CODENAMES") {
    return <CalloutsMatchHistoryCard game={game} currentUserId={currentUserId} />;
  }

  const myPlayer =
    (currentUserId ? game.players.find((p) => p.userId === currentUserId) : undefined) ||
    game.players[0];

  const oppPlayer =
    game.players.find((p) => p.userId !== myPlayer?.userId) ||
    (game.players.length > 1 ? game.players[1] : undefined);

  const outcome = myPlayer?.outcome || "DRAW";
  const isVictory = outcome === "WIN";
  const isDefeat = outcome === "LOSS";

  const myAgent = getAgentById(myPlayer?.details?.secretAgent);
  const oppAgent = getAgentById(oppPlayer?.details?.secretAgent);

  const durationStr = formatDuration(game.startedAt, game.endedAt);
  const relativeTime = formatRelativeTime(game.endedAt || game.startedAt);

  return (
    <div
      className={cn(
        "relative rounded-sm border transition-all duration-150 overflow-hidden bg-vg-surface/95 backdrop-blur-md shadow-xs",
        isVictory
          ? "border-vg-mint/40 hover:border-vg-mint/70"
          : isDefeat
          ? "border-[#FF4655]/35 hover:border-[#FF4655]/60"
          : "border-vg-line hover:border-vg-line-strong/40"
      )}
    >
      <div
        className={cn(
          "absolute top-0 left-0 bottom-0 w-1",
          isVictory ? "bg-vg-mint" : isDefeat ? "bg-[#FF4655]" : "bg-vg-line-strong"
        )}
      />

      <div
        role="button"
        tabIndex={0}
        aria-expanded={isExpanded}
        onClick={() => setIsExpanded((prev) => !prev)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setIsExpanded((prev) => !prev);
          }
        }}
        className="p-3.5 sm:p-4 pl-4.5 sm:pl-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 sm:gap-4 cursor-pointer select-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-vg-line-strong"
      >
        <div className="flex items-center gap-3 sm:gap-4 w-full md:w-auto justify-between md:justify-start">
          <div className="flex flex-col min-w-[80px] sm:min-w-[90px]">
            <span
              className={cn(
                "font-valorant text-lg sm:text-xl tracking-wider leading-none",
                isVictory ? "text-vg-mint" : isDefeat ? "text-[#FF4655]" : "text-vg-ink-soft"
              )}
            >
              {isVictory ? "VICTORY" : isDefeat ? "DEFEAT" : "DRAW"}
            </span>
            <span className="text-xs font-mono text-vg-ink-muted uppercase tracking-widest mt-1">
              {game.mode.replace(/_/g, " ")}
            </span>
          </div>

          <div className="h-8 w-px bg-vg-line hidden sm:block" />

          <div className="flex flex-col text-right sm:text-left text-xs">
            <span className="text-vg-ink font-mono text-xs flex items-center justify-end sm:justify-start gap-1.5">
              <Clock className="h-3.5 w-3.5 text-vg-ink-muted" />
              {durationStr}
            </span>
            <span className="text-xs text-vg-ink-muted font-mono mt-0.5 flex items-center justify-end sm:justify-start gap-1.5">
              <Calendar className="h-3 w-3 text-vg-ink-muted" />
              {relativeTime}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-center gap-3 sm:gap-6 md:gap-8 self-center md:self-auto w-full md:w-auto">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="relative h-10 w-10 sm:h-11 sm:w-11 rounded-sm overflow-hidden border border-vg-line bg-vg-surface-alt shrink-0">
              <Image
                src={myAgent.iconPath}
                alt={myAgent.name}
                fill
                className="object-cover"
              />
            </div>
            <div className="flex flex-col text-left">
              <span className="text-xs font-mono uppercase tracking-wider text-vg-ink-muted">
                YOU
              </span>
              <span className="font-display font-black text-xs sm:text-sm text-vg-ink uppercase tracking-wider">
                {myAgent.name}
              </span>
              <span className="text-xs font-mono text-[#FF4655] uppercase">
                {myAgent.role}
              </span>
            </div>
          </div>

          <div className="w-6 h-6 rotate-45 border border-vg-line bg-vg-surface-alt flex items-center justify-center shrink-0">
            <span className="-rotate-45 font-valorant text-[10px] text-vg-ink-soft tracking-tighter">
              VS
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="flex flex-col text-right">
              <span className="text-xs font-display font-bold uppercase tracking-wider text-vg-ink-soft truncate max-w-[90px] sm:max-w-none">
                {oppPlayer?.name || "OPPONENT"}
              </span>
              <span className="font-display font-black text-xs sm:text-sm text-vg-ink uppercase tracking-wider">
                {oppAgent.name}
              </span>
              <span className="text-xs font-mono text-vg-ink-muted uppercase">
                {oppAgent.role}
              </span>
            </div>
            <div className="relative h-10 w-10 sm:h-11 sm:w-11 rounded-sm overflow-hidden border border-vg-line bg-vg-surface-alt shrink-0">
              <Image
                src={oppAgent.iconPath}
                alt={oppAgent.name}
                fill
                className="object-cover"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between md:justify-end w-full md:w-auto gap-3">
          <div className="flex items-center gap-2 text-xs font-mono">
            <div className="px-2.5 py-1 rounded-sm bg-vg-surface-alt border border-vg-line text-vg-ink-soft">
              <span className="text-vg-ink-muted mr-1.5 text-xs font-mono uppercase tracking-wider">&quot;NO&quot; CARDS</span>
              <span className="text-vg-ink font-bold">{myPlayer?.details?.nosUsed ?? 0}</span>
            </div>
            <div className="px-2.5 py-1 rounded-sm bg-vg-surface-alt border border-vg-line text-vg-ink-soft">
              <span className="text-vg-ink-muted mr-1.5 text-xs font-mono uppercase tracking-wider">GUESSES</span>
              <span className="text-vg-ink font-bold">{myPlayer?.details?.guessesUsed ?? 0}</span>
            </div>
          </div>

          <div
            className={cn(
              "p-1.5 rounded-sm bg-vg-surface-alt border border-vg-line text-vg-ink-soft transition-transform duration-150",
              isExpanded && "rotate-180 text-vg-ink"
            )}
          >
            <ChevronDown className="h-4 w-4" />
          </div>
        </div>
      </div>

      {isExpanded && (
        <div className="border-t border-vg-line bg-vg-canvas/70 p-4 sm:p-5 pl-5 sm:pl-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
            <div className="space-y-2.5">
              <div className="flex items-center gap-2">
                <Swords className="h-3.5 w-3.5 text-[#FF4655]" />
                <span className="font-valorant text-xs tracking-wider text-vg-ink">YOUR MATCH</span>
              </div>
              <div className="p-3 rounded-sm border border-vg-line bg-vg-surface space-y-2 text-xs font-sans">
                <div className="flex justify-between items-center">
                  <span className="text-vg-ink-muted font-sans">Player:</span>
                  <span className="text-vg-ink font-display font-bold uppercase">{myPlayer?.name || "You"}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-vg-ink-muted font-sans">Secret Agent:</span>
                  <span className="text-vg-mint font-display font-bold uppercase">{myAgent.name} ({myAgent.role})</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-vg-ink-muted font-sans">Final Guess:</span>
                  <span className="text-vg-ink font-display font-bold uppercase">{myPlayer?.details?.guess || "None"}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-vg-ink-muted font-sans">&quot;No&quot; Cards Used:</span>
                  <span className="text-vg-ink font-mono font-bold">{myPlayer?.details?.nosUsed ?? 0}</span>
                </div>
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center gap-2">
                <Trophy className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                <span className="font-valorant text-xs tracking-wider text-vg-ink">OPPONENT</span>
              </div>
              <div className="p-3 rounded-sm border border-vg-line bg-vg-surface space-y-2 text-xs font-sans">
                <div className="flex justify-between items-center">
                  <span className="text-vg-ink-muted font-sans">Player:</span>
                  <span className="text-vg-ink font-display font-bold uppercase">{oppPlayer?.name || "Opponent"}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-vg-ink-muted font-sans">Secret Agent:</span>
                  <span className="text-[#FF4655] font-display font-bold uppercase">{oppAgent.name} ({oppAgent.role})</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-vg-ink-muted font-sans">Final Guess:</span>
                  <span className="text-vg-ink font-display font-bold uppercase">{oppPlayer?.details?.guess || "None"}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-vg-ink-muted font-sans">&quot;No&quot; Cards Used:</span>
                  <span className="text-vg-ink font-mono font-bold">{oppPlayer?.details?.nosUsed ?? 0}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
