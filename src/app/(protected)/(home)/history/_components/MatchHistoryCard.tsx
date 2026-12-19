"use client";

import { useState } from "react";
import Image from "next/image";
import { ChevronDown, Swords, Trophy, Clock, Calendar } from "lucide-react";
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
    [key: string]: any;
  };
}

export interface MatchHistoryGame {
  id: string;
  mode: string;
  startedAt: string | null;
  endedAt: string | null;
  summary?: any;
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

export function MatchHistoryCard({ game, currentUserId }: MatchHistoryCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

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
