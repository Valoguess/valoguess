"use client";

import { Skull } from "lucide-react";
import { CalloutsCardDTO, CalloutsWordCategory } from "@/types/callouts";
import { cn } from "@/lib/utils";

const CATEGORY_DOT: Record<CalloutsWordCategory, string> = {
  AGENTS: "bg-[#E8454E]",
  MAPS: "bg-[#34C796]",
  WEAPONS: "bg-[#E5A93C]",
  ABILITIES: "bg-[#7D6FD6]",
  TERMS: "bg-[#60A5FA]",
  VCT: "bg-[#EC4899]",
};

interface CalloutsBoardProps {
  cards: CalloutsCardDTO[];
  isIgl: boolean;
  canReveal: boolean;
  onRevealCard: (cardIndex: number) => void;
}

export function CalloutsBoard({
  cards,
  isIgl,
  canReveal,
  onRevealCard,
}: CalloutsBoardProps) {
  return (
    <div className="board-tray p-2 sm:p-4 select-none overflow-x-auto">
      <div className="grid grid-cols-5 gap-1.5 sm:gap-2.5 min-w-[460px] sm:min-w-0">
        {cards.map((card) => {
          const isRevealed = card.revealed;
          const color = card.color;
          const clickable = canReveal && !isRevealed;

          const revealedStyle =
            color === "ATTACK"
              ? "bg-[#D6363F] border-[#8F2229] text-[#FAF7F0] shadow-[0_2px_0_#721A20]"
              : color === "DEFENSE"
                ? "bg-[#1D4ED8] border-[#1E3A8A] text-[#FAF7F0] shadow-[0_2px_0_#172554]"
                : color === "SPIKE"
                  ? "bg-[#111316] border-[#E8454E] text-[#FAF7F0] shadow-[0_2px_0_#000000]"
                  : "bg-[#C7BEA9] dark:bg-[#494D56] border-[#998F7B] dark:border-[#343942] text-[#1D1E20] dark:text-[#E5E0D5] shadow-[0_2px_0_rgba(0,0,0,0.22)]";

          const keycardHintStyle =
            !isRevealed && color
              ? color === "ATTACK"
                ? "border-t-4 border-t-[#E8454E] bg-[#E8454E]/10"
                : color === "DEFENSE"
                  ? "border-t-4 border-t-[#3B82F6] bg-[#3B82F6]/12"
                  : color === "SPIKE"
                    ? "border-t-4 border-t-[#E8454E] ring-1 ring-[#E8454E]/60 bg-[#111316]/90 text-[#FAF7F0]"
                    : "border-t-4 border-t-[#989286]"
              : "";

          return (
            <button
              key={card.index}
              type="button"
              disabled={!clickable}
              onClick={() => clickable && onRevealCard(card.index)}
              className={cn(
                "relative min-h-[72px] sm:min-h-[88px] lg:min-h-[96px] rounded-xl border p-1.5 sm:p-2.5 flex flex-col items-center justify-between text-center transition-all duration-150",
                isRevealed
                  ? revealedStyle
                  : cn(
                      "bg-vg-card-frame border-vg-card-border text-vg-card-ink shadow-[0_3px_0_var(--vg-card-edge)]",
                      keycardHintStyle,
                      clickable &&
                        "cursor-pointer hover:-translate-y-0.5 hover:border-vg-accent active:translate-y-0.5",
                      !clickable && "cursor-default",
                    ),
              )}
              title={
                isRevealed
                  ? `${card.word} (${color})`
                  : isIgl && color
                    ? `${card.word} — ${color}`
                    : `${card.word} (${card.category})`
              }
            >
              <div className="w-full flex items-center justify-between gap-1">
                <span
                  className={cn(
                    "h-2 w-2 rounded-full shrink-0",
                    isRevealed
                      ? "bg-current opacity-45"
                      : CATEGORY_DOT[card.category] || "bg-vg-ink-muted",
                  )}
                />
                {color === "SPIKE" && (isRevealed || isIgl) && (
                  <Skull className="h-3.5 w-3.5 text-[#E8454E] shrink-0" />
                )}
                {!isRevealed && (
                  <span
                    className={cn(
                      "hidden sm:inline text-[9px] font-semibold uppercase tracking-wide truncate",
                      color === "SPIKE"
                        ? "text-[#E8454E]"
                        : "text-vg-card-muted opacity-80",
                    )}
                  >
                    {card.category}
                  </span>
                )}
              </div>

              <span
                className={cn(
                  "font-display font-black leading-tight break-words w-full text-[11px] sm:text-sm lg:text-[15px] tracking-tight my-auto",
                  isRevealed && color !== "SPIKE" && "opacity-90",
                )}
              >
                {card.word}
              </span>

              <span
                className={cn(
                  "text-[9px] font-bold uppercase tracking-wider leading-none h-3 flex items-center",
                  isRevealed ? "opacity-80" : "opacity-60",
                )}
              >
                {isRevealed
                  ? color === "SPIKE"
                    ? "Spike"
                    : color === "NEUTRAL"
                      ? "Neutral"
                      : color
                  : isIgl && color
                    ? color
                    : ""}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
