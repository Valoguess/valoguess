"use client";

import { useState } from "react";
import { Filter, Loader2, Check, X } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { QuestionItem, QuestionCategory, ALL_QUESTIONS } from "@/lib/data";
import { cn } from "@/lib/utils";

const CATEGORY_LABEL: Record<QuestionCategory | "all", string> = {
  all: "All Categories",
  offense: "Offense",
  defense: "Defense",
  information: "Information",
  mobility: "Mobility",
  control: "Control",
  support: "Support",
  utility: "Utility",
  unique: "Unique",
};

export function QuestionPanel({
  onAsk,
  askedQuestions = {},
  disabled = false,
  disabledReason,
  questions = ALL_QUESTIONS,
}: {
  onAsk: (question: QuestionItem) => void;
  askedQuestions?: Record<string, "yes" | "no">;
  disabled?: boolean;
  disabledReason?: string;
  questions?: QuestionItem[];
}) {
  const [category, setCategory] = useState<QuestionCategory | "all">("all");

  const visible =
    category === "all"
      ? questions
      : questions.filter((q) => q.category === category);

  return (
    <div className="flex flex-col border-2 border-vg-line-strong bg-vg-surface p-3.5 sm:p-5 rounded-xs min-h-[260px] relative overflow-hidden select-none">
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-3 shrink-0 border-b-2 border-vg-line pb-3">
        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#FF4655]" />
            <span className="font-valorant text-sm font-extrabold tracking-wider text-vg-ink uppercase">
              Question Deck
            </span>
          </div>

          <span className="text-xs text-vg-ink-muted font-mono font-bold tabular-nums">
            {visible.length} cards
          </span>

          {disabled && (
            <div className="flex items-center gap-2 text-xs text-vg-ink bg-vg-canvas px-2.5 py-1 rounded-xs border border-vg-line">
              <Loader2 className="h-3 w-3 animate-spin text-[#FF4655]" />
              <span className="truncate max-w-[180px] sm:max-w-none font-display font-bold uppercase tracking-wide">
                {disabledReason || "Waiting..."}
              </span>
            </div>
          )}
        </div>

        <Select
          value={category}
          onValueChange={(val) => {
            if (val) setCategory(val as QuestionCategory | "all");
          }}
        >
          <SelectTrigger className="w-full sm:w-44 bg-vg-canvas border-2 border-vg-line text-vg-ink hover:border-vg-line-strong text-xs h-8.5 rounded-xs font-display font-bold">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent className="bg-vg-surface border-2 border-vg-line-strong text-vg-ink">
            {(
              [
                "all",
                "offense",
                "defense",
                "information",
                "mobility",
                "control",
                "support",
                "utility",
                "unique",
              ] as const
            ).map((c) => (
              <SelectItem
                key={c}
                value={c}
                className="hover:bg-vg-canvas focus:bg-vg-canvas text-xs font-display font-bold"
              >
                {CATEGORY_LABEL[c]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex-1 overflow-y-auto pr-1 max-h-[300px]">
        {visible.length === 0 ? (
          <div className="flex h-full min-h-[140px] flex-col items-center justify-center text-vg-ink-muted text-xs font-body">
            <Filter className="h-5 w-5 mb-2 opacity-40" />
            <span>No questions in this category.</span>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2">
            {visible.map((q) => {
              const answer = askedQuestions[q.id];
              const isYes = answer === "yes";
              const isNo = answer === "no";
              const isAsked = isYes || isNo;

              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => !disabled && !isAsked && onAsk(q)}
                  disabled={disabled || isAsked}
                  title={q.description || q.label}
                  className={cn(
                    "flex flex-col justify-between rounded-xs border-2 p-3 text-left transition-all relative min-h-[82px]",
                    disabled || isAsked
                      ? "cursor-not-allowed"
                      : "cursor-pointer hover:border-[#FF4655] hover:-translate-y-0.5 active:scale-[0.98]",
                    isYes && "border-vg-mint bg-vg-mint-bg text-vg-ink",
                    isNo && "border-[#FF4655] bg-[#FF4655]/10 text-vg-ink",
                    !isAsked &&
                      (disabled
                        ? "border-vg-line bg-vg-surface-alt/50 text-vg-ink-muted"
                        : "border-vg-line bg-vg-surface-alt/60 text-vg-ink hover:bg-vg-surface"),
                  )}
                >
                  <span className="text-[11px] uppercase tracking-wider font-body font-semibold text-vg-ink-muted">
                    {q.category}
                  </span>

                  <span className="text-[13px] font-body font-semibold leading-snug line-clamp-2 my-1">
                    {q.label}
                  </span>

                  {isAsked && (
                    <div
                      className={cn(
                        "flex items-center gap-1 text-xs font-valorant font-extrabold uppercase tracking-wider",
                        isYes ? "text-vg-mint" : "text-[#FF4655]",
                      )}
                    >
                      {isYes ? (
                        <>
                          <Check className="h-3.5 w-3.5 stroke-[3]" />
                          <span>Yes</span>
                        </>
                      ) : (
                        <>
                          <X className="h-3.5 w-3.5 stroke-[3]" />
                          <span>No</span>
                        </>
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
