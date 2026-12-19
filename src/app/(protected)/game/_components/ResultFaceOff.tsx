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
}: ResultFaceOffProps) {
  return (
    <div className="flex flex-col justify-between h-full py-1 gap-4">
      <div className="flex flex-col items-center text-center">
        <h1
          className={cn(
            "font-valorant text-4xl sm:text-5xl md:text-6xl font-black uppercase tracking-[0.08em] leading-none select-none",
            isTie
              ? "text-amber-600 dark:text-amber-400"
              : isVictory
                ? "text-vg-mint"
                : "text-[#FF4655]",
          )}
        >
          {isTie ? "Draw" : isVictory ? "Victory" : "Defeat"}
        </h1>
        <p className="text-vg-ink-soft text-xs sm:text-sm font-medium mt-2">
          {isTie
            ? "All guesses exhausted without a winner."
            : isVictory
              ? `${userName} nailed ${oppAgentObj.name.toUpperCase()}!`
              : `${oppName} cracked your agent first!`}
        </p>
      </div>

      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-5 px-1 sm:px-2 my-auto max-h-[460px]">
        <div
          className={cn(
            "rounded-xs border-2 p-3 sm:p-4 bg-[#0F1923] text-white flex flex-col clip-notch-tr",
            isVictory ? "border-vg-mint" : "border-vg-line-strong",
          )}
        >
          <span className="text-xs text-[#3CF2C4] font-display font-bold uppercase tracking-widest mb-2 text-center block">
            Your Agent
          </span>

          <div className="relative aspect-[4/5] w-full max-w-[140px] sm:max-w-[210px] mx-auto overflow-hidden border border-[#ECE8E1]/15 rounded-xs bg-[#15212E]">
            <AgentPortrait
              src={myAgentObj.bannerPath || `/agents/banner/${myAgentObj.id}.webp`}
              alt={myAgentObj.name}
              className="object-cover object-top"
            />
          </div>

          <div className="text-center mt-2.5">
            <h3 className="font-valorant text-sm sm:text-xl font-black uppercase text-white tracking-wider leading-none truncate">
              {myAgentObj.name}
            </h3>
            <span className="text-xs text-[#ECE8E1]/65 uppercase tracking-wider font-display font-bold mt-1.5 block leading-none">
              {myAgentObj.role}
            </span>
          </div>
        </div>

        <div className="h-10 w-10 sm:h-12 sm:w-12 rounded-xs bg-vg-canvas border-2 border-vg-line-strong flex items-center justify-center text-vg-ink shrink-0">
          <Swords className="h-5 w-5 sm:h-6 sm:w-6" />
        </div>

        <div
          className={cn(
            "rounded-xs border-2 p-3 sm:p-4 bg-[#0F1923] text-white flex flex-col clip-notch-tr",
            isDefeat ? "border-[#FF4655]" : "border-vg-line-strong",
          )}
        >
          <span className="text-xs text-[#FF4655] font-display font-bold uppercase tracking-widest mb-2 text-center block">
            Rival&apos;s Agent
          </span>

          <div className="relative aspect-[4/5] w-full max-w-[140px] sm:max-w-[210px] mx-auto overflow-hidden border border-[#ECE8E1]/15 rounded-xs bg-[#15212E]">
            <AgentPortrait
              src={oppAgentObj.bannerPath || `/agents/banner/${oppAgentObj.id}.webp`}
              alt={oppAgentObj.name}
              className="object-cover object-top"
            />
          </div>

          <div className="text-center mt-2.5">
            <h3 className="font-valorant text-sm sm:text-xl font-black uppercase text-white tracking-wider leading-none truncate">
              {oppAgentObj.name}
            </h3>
            <span className="text-xs text-[#ECE8E1]/65 uppercase tracking-wider font-display font-bold mt-1.5 block leading-none">
              {oppAgentObj.role}
            </span>
          </div>
        </div>
      </div>

      <div
        className={cn(
          "rounded-xs border-2 p-3 text-center flex items-center justify-center gap-2 font-display font-bold uppercase tracking-wider text-xs sm:text-sm",
          isTie
            ? "border-amber-600 bg-amber-500/15 text-amber-700 dark:text-amber-300"
            : isVictory
              ? "border-vg-mint bg-vg-mint-bg text-vg-mint"
              : "border-[#FF4655] bg-[#FF4655]/12 text-[#FF4655]",
        )}
      >
        {isTie ? <Scale className="h-4 w-4 shrink-0" /> : <Trophy className="h-4 w-4 shrink-0" />}
        <span>
          {isTie
            ? "Stalemate — all guesses spent without a match."
            : isVictory
              ? `Match won — ${userName} identified ${oppAgentObj.name.toUpperCase()}.`
              : `${oppName} identified ${myAgentObj.name.toUpperCase()} first.`}
        </span>
      </div>

      <div className="rounded-xs border-2 border-vg-line-strong bg-vg-surface p-3.5 sm:p-4 flex flex-col shrink-0">
        <h4 className="font-valorant text-xs font-extrabold uppercase tracking-wider text-vg-ink mb-3 block leading-none">
          Match Stats
        </h4>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 text-center">
          <StatCol
            icon={<Target className="h-4 w-4 text-vg-ink" />}
            label="Rounds"
            val={String(roundsPlayed)}
          />
          <StatCol
            icon={<HelpCircle className="h-4 w-4 text-[#6D5CE7]" />}
            label="Questions"
            val={String(totalQuestions)}
          />
          <StatCol
            icon={<X className="h-4 w-4 text-[#FF4655]" />}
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
                ? "text-amber-600 dark:text-amber-400"
                : isVictory
                  ? "text-vg-mint"
                  : "text-[#FF4655]"
            }
          />
        </div>
      </div>
    </div>
  );
}
