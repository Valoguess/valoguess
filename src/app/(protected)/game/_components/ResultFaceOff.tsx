"use client";

import {
  Swords,
  Target,
  HelpCircle,
  X,
  Search,
  TrendingUp,
  Trophy,
  Scale,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Agent } from "@/lib/data";
import { AgentPortrait } from "@/components/AgentPortrait";
import { StatCol } from "./StatCol";

interface ResultFaceOffProps {
  isVictory: boolean;
  isTie: boolean;
  isDefeat: boolean;
  userName: string;
  oppName: string;
  myAgentObj: Agent;
  oppAgentObj: Agent;
  roundsPlayed: number;
  totalQuestions: number;
  userNosUsed: number;
  opponentNosUsed: number;
  guessesMade: number;
  accuracy: string;
  mySeriesWins?: number;
  oppSeriesWins?: number;
}

export function ResultFaceOff({
  isVictory,
  isTie,
  isDefeat,
  userName,
  oppName,
  myAgentObj,
  oppAgentObj,
  roundsPlayed,
  totalQuestions,
  userNosUsed,
  opponentNosUsed,
  guessesMade,
  accuracy,
  mySeriesWins = 0,
  oppSeriesWins = 0,
}: ResultFaceOffProps) {
  const hasSeriesScore = mySeriesWins > 0 || oppSeriesWins > 0;
  return (
    <div className="flex flex-col justify-between h-full py-1 gap-4">
      <div className="flex flex-col items-center text-center">
        <h1
          className={cn(
            "font-display text-4xl sm:text-5xl md:text-6xl font-black tracking-tight leading-none select-none",
            isTie
              ? "text-vg-brass"
              : isVictory
                ? "text-vg-mint"
                : "text-vg-accent",
          )}
        >
          {isTie ? "Draw" : isVictory ? "Victory!" : "Defeat"}
        </h1>
        <p className="text-vg-ink-soft text-xs sm:text-sm font-medium mt-2">
          {isTie
            ? "All guesses spent without a winner."
            : isVictory
              ? `${userName} guessed ${oppAgentObj.name}!`
              : `${oppName} guessed your agent first.`}
        </p>
        {hasSeriesScore && (
          <span className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-vg-surface border border-vg-line-strong text-xs font-semibold text-vg-ink shadow-[0_1px_0_var(--vg-edge)]">
            <span className="text-vg-ink-muted">Series</span>
            <span className="font-mono font-bold tabular-nums">
              {mySeriesWins} – {oppSeriesWins}
            </span>
          </span>
        )}
      </div>

      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 sm:gap-6 px-1 sm:px-2 my-auto max-h-[460px]">
        <div
          className={cn(
            "card-standee p-2.5 flex flex-col sm:-rotate-[1.5deg] transition-transform hover:rotate-0",
            isVictory && "ring-2 ring-vg-mint ring-offset-2 ring-offset-vg-canvas",
          )}
        >
          <span className="text-[11px] text-vg-card-muted font-bold uppercase tracking-wider mb-1.5 text-center block">
            Your card
          </span>

          <div className="relative aspect-[4/5] w-full max-w-[160px] sm:max-w-[220px] mx-auto overflow-hidden rounded-[10px] bg-[#1D1E20]">
            <AgentPortrait
              src={myAgentObj.bannerPath || `/agents/banner/${myAgentObj.id}.webp`}
              alt={myAgentObj.name}
              className="object-cover object-top"
            />
          </div>

          <div className="text-center mt-2.5 mb-0.5 text-vg-card-ink">
            <h3 className="font-display text-base sm:text-xl font-black tracking-tight leading-none truncate">
              {myAgentObj.name}
            </h3>
            <span className="text-[11px] text-vg-card-muted font-semibold mt-1 block leading-none">
              {myAgentObj.role}
            </span>
          </div>
        </div>

        <div className="h-10 w-10 sm:h-12 sm:w-12 rounded-full bg-vg-surface border-2 border-vg-line-strong flex items-center justify-center text-vg-ink-soft shrink-0 shadow-[0_3px_0_var(--vg-edge)]">
          <Swords className="h-5 w-5" />
        </div>

        <div
          className={cn(
            "card-standee p-2.5 flex flex-col sm:rotate-[1.5deg] transition-transform hover:rotate-0",
            isDefeat && "ring-2 ring-vg-accent ring-offset-2 ring-offset-vg-canvas",
          )}
        >
          <span className="text-[11px] text-vg-accent font-bold uppercase tracking-wider mb-1.5 text-center block">
            Rival&apos;s card
          </span>

          <div className="relative aspect-[4/5] w-full max-w-[160px] sm:max-w-[220px] mx-auto overflow-hidden rounded-[10px] bg-[#1D1E20]">
            <AgentPortrait
              src={oppAgentObj.bannerPath || `/agents/banner/${oppAgentObj.id}.webp`}
              alt={oppAgentObj.name}
              className="object-cover object-top"
            />
          </div>

          <div className="text-center mt-2.5 mb-0.5 text-vg-card-ink">
            <h3 className="font-display text-base sm:text-xl font-black tracking-tight leading-none truncate">
              {oppAgentObj.name}
            </h3>
            <span className="text-[11px] text-vg-card-muted font-semibold mt-1 block leading-none">
              {oppAgentObj.role}
            </span>
          </div>
        </div>
      </div>

      <div
        className={cn(
          "rounded-xl border p-3 text-center flex items-center justify-center gap-2 font-semibold text-xs sm:text-sm",
          isTie
            ? "border-[#E5A93C]/50 bg-[#E5A93C]/12 text-vg-brass"
            : isVictory
              ? "border-vg-mint/50 bg-vg-mint-bg text-vg-mint"
              : "border-vg-accent/50 bg-vg-accent/12 text-vg-accent",
        )}
      >
        {isTie ? <Scale className="h-4 w-4 shrink-0" /> : <Trophy className="h-4 w-4 shrink-0" />}
        <span>
          {isTie
            ? "Stalemate — all guesses spent without a match."
            : isVictory
              ? `You revealed ${oppAgentObj.name} first.`
              : `${oppName} revealed ${myAgentObj.name} first.`}
        </span>
      </div>

      <div className="board-tray p-3.5 sm:p-4 flex flex-col shrink-0">
        <h4 className="font-display text-xs font-extrabold uppercase tracking-wider text-vg-ink-muted mb-3 block leading-none">
          Match stats
        </h4>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 text-center">
          <StatCol
            icon={<Target className="h-4 w-4 text-vg-ink" />}
            label="Rounds"
            val={String(roundsPlayed)}
          />
          <StatCol
            icon={<HelpCircle className="h-4 w-4 text-[#7D6FD6]" />}
            label="Questions"
            val={String(totalQuestions)}
          />
          <StatCol
            icon={<X className="h-4 w-4 text-vg-accent" />}
            label="Your No's"
            val={String(userNosUsed)}
          />
          <StatCol
            icon={<X className="h-4 w-4 text-vg-ink-muted" />}
            label="Rival No's"
            val={String(opponentNosUsed)}
          />
          <StatCol
            icon={<Search className="h-4 w-4 text-vg-ink" />}
            label="Guesses"
            val={String(guessesMade)}
          />
          <StatCol
            icon={<TrendingUp className="h-4 w-4 text-vg-mint" />}
            label="Accuracy"
            val={isTie ? "0%" : accuracy}
            valClass={
              isTie
                ? "text-vg-brass"
                : isVictory
                  ? "text-vg-mint"
                  : "text-vg-accent"
            }
          />
        </div>
      </div>
    </div>
  );
}
