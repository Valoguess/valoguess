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
    <div className="flex flex-col border-2 border-[#0F1923] bg-[#0F1923] text-[#ECE8E1] p-5 sm:p-6 rounded-xs relative min-h-[220px] sm:min-h-[250px] justify-between mb-4">
      <div className="flex justify-center">
        <span className="px-3 py-1 bg-[#FF4655] text-white font-display text-xs font-extrabold uppercase tracking-widest rounded-xs">
          Rival Asked
        </span>
      </div>

      <div className="text-center my-auto flex flex-col gap-2 px-2 py-4">
        <h2 className="text-white font-valorant text-xl sm:text-2xl md:text-3xl font-black uppercase tracking-wider leading-tight">
          {question.label.toUpperCase()}?
        </h2>
        <p className="text-[#ECE8E1]/75 text-xs sm:text-sm max-w-md mx-auto leading-relaxed font-body">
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
            "flex items-center justify-center gap-2 rounded-xs bg-[#3CF2C4] hover:bg-[#2ee3b5] py-3.5 px-4 text-[#0F1923] transition font-valorant text-sm sm:text-base font-black uppercase tracking-wider cursor-pointer active:translate-y-0.5",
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

        <span className="text-[#ECE8E1]/40 font-display font-bold text-xs tracking-widest uppercase select-none">
          or
        </span>

        <button
          type="button"
          onClick={() => onAnswer("no")}
          disabled={isAnswering}
          className={cn(
            "flex items-center justify-center gap-2 rounded-xs bg-[#FF4655] hover:bg-[#e03847] py-3.5 px-4 text-white transition font-valorant text-sm sm:text-base font-black uppercase tracking-wider cursor-pointer active:translate-y-0.5",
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
