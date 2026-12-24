"use client";

import { Skull } from "lucide-react";
import { CalloutsCardDTO } from "@/types/callouts";
import { getCalloutsWordAsset } from "@/consts/calloutsAssets";
import { cn } from "@/lib/utils";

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
          const asset = getCalloutsWordAsset(card.word);
          const isDarkSurface =
            (isRevealed && color !== "NEUTRAL") ||
            (!isRevealed && color === "SPIKE");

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

          const monoIconClass = isDarkSurface
            ? "invert-0 opacity-85"
            : isRevealed
              ? "invert dark:invert-0 opacity-60"
              : "invert dark:invert-0 opacity-75";

          return (
            <button
              key={card.index}
              type="button"
              disabled={!clickable}
              onClick={() => clickable && onRevealCard(card.index)}
              className={cn(
                "relative overflow-hidden min-h-[78px] sm:min-h-[94px] lg:min-h-[102px] rounded-xl border p-1.5 sm:p-2.5 flex flex-col items-center justify-between text-center transition-all duration-150",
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
              {asset?.kind === "map" && (
                <>
                  <img
                    src={asset.src}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    className={cn(
                      "absolute inset-0 w-full h-full object-cover pointer-events-none",
                      isRevealed
                        ? "opacity-15 mix-blend-luminosity"
                        : "opacity-20 dark:opacity-28",
                    )}
                  />
                  {!isRevealed && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 pointer-events-none bg-gradient-to-t from-black/20 via-transparent to-black/15"
                    />
                  )}
                </>
              )}

              <div className="relative z-10 w-full flex items-center justify-end gap-1 min-h-[14px]">
                {color === "SPIKE" && (isRevealed || isIgl) && (
                  <Skull className="h-3.5 w-3.5 text-[#E8454E] shrink-0 mr-auto" />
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

              <div className="relative z-10 flex flex-col items-center justify-center gap-1 w-full my-auto py-0.5">
                {asset?.kind === "agent" && (
                  <img
                    src={asset.src}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    className={cn(
                      "h-6 w-6 sm:h-7 sm:w-7 rounded-md object-cover object-top border border-vg-card-border/60 shrink-0 pointer-events-none",
                      isRevealed && "opacity-75 grayscale-[30%]",
                    )}
                  />
                )}
                {asset?.kind === "weapon" && (
                  <img
                    src={asset.src}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    className={cn(
                      "h-4 sm:h-5 w-auto max-w-[78%] object-contain pointer-events-none",
                      monoIconClass,
                    )}
                  />
                )}
                {asset?.kind === "ability" && (
                  <img
                    src={asset.src}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    className={cn(
                      "h-5 w-5 sm:h-6 sm:w-6 object-contain pointer-events-none",
                      monoIconClass,
                    )}
                  />
                )}

                <span
                  className={cn(
                    "font-display font-black leading-tight break-words w-full text-[11px] sm:text-sm lg:text-[15px] tracking-tight",
                    isRevealed && color !== "SPIKE" && "opacity-95",
                  )}
                >
                  {card.word}
                </span>
              </div>

              <span
                className={cn(
                  "relative z-10 text-[9px] font-bold uppercase tracking-wider leading-none h-3 flex items-center",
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
