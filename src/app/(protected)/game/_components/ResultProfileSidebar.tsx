"use client";

import {
  Shield,
  Trophy,
  Swords,
  HelpCircle,
  X,
  Target,
  Check,
  Clock,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Agent } from "@/lib/data";
import { AgentPortrait } from "@/components/AgentPortrait";
import { SummaryRow } from "./SummaryRow";

interface ResultProfileSidebarProps {
  userName: string;
  myAgentObj: Agent;
  isVictory: boolean;
  isTie: boolean;
  oppName: string;
  oppAgentObj: Agent;
  totalQuestions: number;
  userNosUsed: number;
  maxNos: number;
  guessesMade: number;
  timeTaken: string;
  roundsPlayed: number;
  maxRounds?: number;
}

export function ResultProfileSidebar({
  userName,
  myAgentObj,
  isVictory,
  isTie,
  oppName,
  oppAgentObj,
  totalQuestions,
  userNosUsed,
  maxNos,
  guessesMade,
  timeTaken,
  roundsPlayed,
  maxRounds = -1,
}: ResultProfileSidebarProps) {
  return (
    <div className="flex flex-col gap-4 h-full overflow-y-auto pr-1">
      <div className="rounded-xs border-2 border-vg-line-strong bg-vg-surface p-4 flex flex-col items-center shrink-0">
        <div className="relative">
          <div className="relative flex h-20 w-20 items-center justify-center rounded-full border-2 border-vg-line-strong overflow-hidden bg-[#0F1923]">
            <AgentPortrait
              src={myAgentObj.iconPath || `/agents/icon/${myAgentObj.id}.webp`}
              alt={userName}
              className="object-cover"
            />
          </div>
          <div className="absolute -bottom-1 -right-1 bg-[#0F1923] p-1 rounded-full border-2 border-vg-surface">
            <Shield className="h-3.5 w-3.5 text-[#3CF2C4]" />
          </div>
        </div>

        <h3 className="font-valorant text-xl font-extrabold uppercase tracking-wide text-vg-ink mt-3 truncate max-w-full">
          {userName}
        </h3>
        <span className="text-xs font-display font-bold text-vg-ink-muted uppercase tracking-wider mt-0.5">
          {myAgentObj.role}
        </span>

        <div
          className={cn(
            "rounded-xs w-full flex items-center justify-center gap-2 py-2 mt-4 font-valorant font-extrabold text-xs uppercase tracking-widest",
            isTie
              ? "bg-amber-400 text-[#0F1923]"
              : isVictory
                ? "bg-vg-mint text-white dark:text-[#0F1923]"
                : "bg-[#FF4655] text-white",
          )}
        >
          {isTie ? (
            <Swords className="h-3.5 w-3.5" />
          ) : (
            <Trophy className="h-3.5 w-3.5" />
          )}
          {isTie ? "Draw" : isVictory ? "Winner" : "Defeated"}
        </div>
      </div>

      <div className="rounded-xs border-2 border-vg-line-strong bg-vg-surface p-4 flex flex-col shrink-0">
        <h4 className="font-valorant text-xs font-extrabold uppercase tracking-wider text-vg-ink mb-3">
          Game Summary
        </h4>

        <div className="space-y-0.5">
          <SummaryRow
            icon={<HelpCircle className="h-3.5 w-3.5" />}
            label="Questions Asked"
            value={String(totalQuestions)}
          />
          <SummaryRow
            icon={<X className="h-3.5 w-3.5 text-[#FF4655]" />}
            label="No Answers Used"
            value={`${userNosUsed} / ${maxNos === -1 ? "∞" : maxNos}`}
            valueClass="text-[#FF4655]"
          />
          <SummaryRow
            icon={<Target className="h-3.5 w-3.5 text-vg-mint" />}
            label="Guesses Made"
            value={String(guessesMade)}
          />
          <SummaryRow
            icon={<Check className="h-3.5 w-3.5 text-vg-mint" />}
            label="Correct Guess"
            value={isTie ? "Draw" : isVictory ? "Yes" : "No"}
            valueClass={
              isTie
                ? "text-amber-600 dark:text-amber-400"
                : isVictory
                  ? "text-vg-mint"
                  : "text-[#FF4655]"
            }
          />
          <SummaryRow
            icon={<Clock className="h-3.5 w-3.5" />}
            label="Duration"
            value={timeTaken}
            valueClass="font-mono"
          />
        </div>
      </div>

      <div className="rounded-xs border-2 border-vg-line-strong bg-vg-surface p-4 flex flex-col shrink-0">
        <h4 className="font-valorant text-xs font-extrabold uppercase tracking-wider text-vg-ink mb-3">
          Overview
        </h4>

        <div className="space-y-2 text-xs">
          <div className="flex justify-between items-center py-1 border-b border-vg-line">
            <span className="text-vg-ink-muted font-display font-bold uppercase tracking-wider">
              Victor
            </span>
            <span className="font-display font-bold text-vg-ink uppercase">
              {isTie ? "None (Draw)" : isVictory ? userName : oppName}
            </span>
          </div>

          <div className="flex justify-between items-center py-1 border-b border-vg-line">
            <span className="text-vg-ink-muted font-display font-bold uppercase tracking-wider">
              Rounds
            </span>
            <span className="font-mono font-bold text-vg-ink tabular-nums">
              {roundsPlayed} / {maxRounds === -1 ? "∞" : maxRounds}
            </span>
          </div>

          <div className="flex justify-between items-center py-1">
            <span className="text-vg-ink-muted font-display font-bold uppercase tracking-wider">
              Rival Agent
            </span>
            <span className="font-valorant font-extrabold text-[#FF4655] uppercase">
              {oppAgentObj.name}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
