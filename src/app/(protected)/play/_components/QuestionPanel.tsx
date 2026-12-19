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
  all: "All categories",
  offense: "Offense",
  defense: "Defense",
  information: "Information",
  mobility: "Mobility",
  control: "Control",
  support: "Support",
  utility: "Utility",
  unique: "Unique",
};

const CATEGORY_DOT: Record<QuestionCategory, string> = {
  offense: "bg-[#E8454E]",
  defense: "bg-[#147555]",
  information: "bg-[#3B82F6]",
  mobility: "bg-[#E5A93C]",
  control: "bg-[#7D6FD6]",
  support: "bg-[#34C796]",
  utility: "bg-[#EC4899]",
  unique: "bg-[#F97316]",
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
    <div className="flex flex-col board-tray p-3.5 sm:p-5 min-h-[260px] relative overflow-hidden select-none">
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-3 shrink-0 border-b border-vg-line pb-3">
        <div className="flex items-center gap-2.5 flex-wrap">
          <h2 className="font-display text-base font-black tracking-tight text-vg-ink">
            Question Deck
          </h2>

          <span className="text-xs text-vg-ink-muted font-mono font-semibold tabular-nums">
            {visible.length} cards
          </span>

          {disabled && (
            <div className="flex items-center gap-2 text-xs text-vg-ink-soft bg-vg-canvas px-2.5 py-1 rounded-full border border-vg-line">
              <Loader2 className="h-3 w-3 animate-spin text-vg-accent" />
              <span className="truncate max-w-[180px] sm:max-w-none font-medium">
                {disabledReason || "Waiting…"}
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
          <SelectTrigger className="w-full sm:w-44 bg-vg-canvas border border-vg-line-strong text-vg-ink text-xs h-9 rounded-lg font-medium">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent className="bg-vg-surface border border-vg-line-strong text-vg-ink rounded-xl">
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
                className="hover:bg-vg-surface-alt focus:bg-vg-surface-alt text-xs font-medium"
              >
                {CATEGORY_LABEL[c]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex-1 overflow-y-auto pr-1 max-h-[290px]">
        {visible.length === 0 ? (
          <div className="flex h-full min-h-[140px] flex-col items-center justify-center text-vg-ink-muted text-xs font-body">
            <Filter className="h-5 w-5 mb-2 opacity-40" />
            <span>No cards in this category.</span>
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
                    "flex flex-col justify-between rounded-xl border p-3 text-left transition-all relative min-h-[86px]",
                    disabled || isAsked
                      ? "cursor-not-allowed"
                      : "cursor-pointer hover:-translate-y-0.5 hover:border-vg-accent shadow-[0_2px_0_var(--vg-edge)] active:translate-y-0",
                    isYes && "border-vg-mint bg-vg-mint-bg text-vg-ink",
                    isNo && "border-vg-accent/60 bg-vg-accent/10 text-vg-ink",
                    !isAsked &&
                      (disabled
                        ? "border-vg-line bg-vg-surface-alt/40 text-vg-ink-muted"
                        : "border-vg-line bg-vg-canvas/80 text-vg-ink hover:bg-vg-surface"),
                  )}
                >
                  <span className="flex items-center gap-1.5 text-[11px] font-medium text-vg-ink-muted">
                    <span
                      className={cn(
                        "h-2 w-2 rounded-full shrink-0",
                        CATEGORY_DOT[q.category] || "bg-vg-ink-muted",
                      )}
                    />
                    <span className="capitalize truncate">{q.category}</span>
                  </span>

                  <span className="text-[13px] font-body font-semibold leading-snug line-clamp-2 my-1">
                    {q.label}
                  </span>

                  {isAsked && (
                    <div
                      className={cn(
                        "flex items-center gap-1 text-xs font-bold",
                        isYes ? "text-vg-mint" : "text-vg-accent",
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
