"use client";

import { Check, X, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { QuestionItem } from "@/lib/data";

interface OpponentQuestionPromptProps {
  question: QuestionItem;
  isAnswering: boolean;
  onAnswer: (answer: "yes" | "no") => void;
}

export function OpponentQuestionPrompt({
  question,
  isAnswering,
  onAnswer,
}: OpponentQuestionPromptProps) {
  return (
    <div className="flex flex-col card-standee p-5 sm:p-6 relative min-h-[220px] sm:min-h-[245px] justify-between mb-2 text-vg-card-ink">
      <div className="flex justify-center">
        <span className="px-3 py-1 bg-[#E8454E] text-[#FAF7F0] text-xs font-bold rounded-full">
          Your rival asks
        </span>
      </div>

      <div className="text-center my-auto flex flex-col gap-1.5 px-2 py-4">
        <h2 className="text-vg-card-ink font-display text-2xl sm:text-3xl font-black tracking-tight leading-tight">
          {question.label}?
        </h2>
        <p className="text-vg-card-muted text-xs sm:text-sm max-w-md mx-auto leading-relaxed font-body">
          {question.description ||
            `Does your secret agent match: "${question.label}"?`}
        </p>
      </div>

      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 sm:gap-5">
        <button
          type="button"
          onClick={() => onAnswer("yes")}
          disabled={isAnswering}
          className={cn(
            "flex items-center justify-center gap-2 rounded-xl bg-[#147555] hover:bg-[#106247] py-3.5 px-4 text-[#FAF7F0] shadow-[0_3px_0_#0B4432] transition font-display text-base font-extrabold cursor-pointer active:translate-y-0.5",
            isAnswering && "opacity-50 cursor-not-allowed",
          )}
        >
          {isAnswering ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Check className="h-5 w-5 stroke-[3]" />
          )}
          <span>Yes</span>
        </button>

        <span className="text-vg-card-muted font-semibold text-xs select-none">
          or
        </span>

        <button
          type="button"
          onClick={() => onAnswer("no")}
          disabled={isAnswering}
          className={cn(
            "flex items-center justify-center gap-2 rounded-xl bg-[#D6363F] hover:bg-[#BF2C35] py-3.5 px-4 text-[#FAF7F0] shadow-[0_3px_0_#8F2229] transition font-display text-base font-extrabold cursor-pointer active:translate-y-0.5",
            isAnswering && "opacity-50 cursor-not-allowed",
          )}
        >
          {isAnswering ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <X className="h-5 w-5 stroke-[3]" />
          )}
          <span>No</span>
        </button>
      </div>
    </div>
  );
}
