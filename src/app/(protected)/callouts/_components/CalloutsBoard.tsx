"use client";

import { Lock, Skull } from "lucide-react";
import {
  CalloutsCardDTO,
  CalloutsPlayerDTO,
  CalloutsTeam,
} from "@/types/callouts";
import { getCalloutsWordAsset } from "@/consts/calloutsAssets";
import { cn } from "@/lib/utils";

interface CalloutsBoardProps {
  cards: CalloutsCardDTO[];
  cardMarks: Record<string, string[]>;
  players: CalloutsPlayerDTO[];
  myId?: string;
  activeTeam: CalloutsTeam;
  isIgl: boolean;
  canReveal: boolean;
  onToggleMark: (cardIndex: number) => void;
  onRevealCard: (cardIndex: number) => void;
}

export function CalloutsBoard({
  cards,
  cardMarks,
  players,
  myId,
  activeTeam,
  isIgl,
  canReveal,
  onToggleMark,
  onRevealCard,
}: CalloutsBoardProps) {
  const playerNameById = new Map(players.map((p) => [p.id, p.name]));
  const isActiveAttack = activeTeam === "ATTACK";

  return (
    <div className="board-tray p-2 sm:p-4 select-none overflow-x-auto">
      <div className="grid grid-cols-5 gap-1.5 sm:gap-2.5 min-w-[460px] sm:min-w-0">
        {cards.map((card) => {
          const isRevealed = card.revealed;
          const color = card.color;
          const clickable = canReveal && !isRevealed;
          const asset = getCalloutsWordAsset(card.word);
          const marks = isRevealed ? [] : (cardMarks[String(card.index)] ?? []);
          const hasMarks = marks.length > 0;
          const visibleMarks = marks.slice(0, 2);
          const extraMarkCount = Math.max(0, marks.length - visibleMarks.length);
          const isDarkSurface =
            (isRevealed && color !== "NEUTRAL") ||
            (!isRevealed && color === "SPIKE");

          const revealedStyle =
            color === "ATTACK"
              ? "bg-[#D6363F] border-[#8F2229] text-[#FAF7F0] shadow-[0_2px_0_#721A20] opacity-80"
              : color === "DEFENSE"
                ? "bg-[#1D4ED8] border-[#1E3A8A] text-[#FAF7F0] shadow-[0_2px_0_#172554] opacity-80"
                : color === "SPIKE"
                  ? "bg-[#111316] border-[#E8454E] text-[#FAF7F0] shadow-[0_2px_0_#000000]"
                  : "bg-[#C7BEA9] dark:bg-[#494D56] border-[#998F7B] dark:border-[#343942] text-[#1D1E20] dark:text-[#E5E0D5] shadow-[0_2px_0_rgba(0,0,0,0.22)] opacity-80";

          const keycardHintStyle =
            !isRevealed && color
              ? color === "ATTACK"
                ? "border-vg-accent/70 bg-vg-accent/12"
                : color === "DEFENSE"
                  ? "border-[#3B82F6]/70 bg-[#3B82F6]/14"
                  : color === "SPIKE"
                    ? "bg-[#14161A] border-[#E8454E] ring-1 ring-[#E8454E]/50 text-[#FAF7F0]"
                    : "border-vg-card-border bg-vg-card-frame"
              : "";

          const markRingStyle =
            !isRevealed && hasMarks
              ? isActiveAttack
                ? "ring-2 ring-vg-accent/75 border-vg-accent"
                : "ring-2 ring-vg-defense/75 border-vg-defense"
              : "";

          const monoIconClass = isDarkSurface
            ? "invert-0 opacity-85"
            : isRevealed
              ? "invert dark:invert-0 opacity-60"
              : "invert dark:invert-0 opacity-75";

          return (
            <div
              key={card.index}
              role={clickable ? "button" : undefined}
              tabIndex={clickable ? 0 : undefined}
              onClick={() => clickable && onToggleMark(card.index)}
              onKeyDown={(e) => {
                if (!clickable) return;
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onToggleMark(card.index);
                }
              }}
              className={cn(
                "relative overflow-hidden min-h-[82px] sm:min-h-[98px] lg:min-h-[108px] rounded-xl border p-1.5 sm:p-2.5 flex flex-col items-center justify-between text-center transition-all duration-150 outline-none focus-visible:ring-2 focus-visible:ring-vg-accent",
                isRevealed
                  ? revealedStyle
                  : cn(
                      "bg-vg-card-frame border-vg-card-border text-vg-card-ink shadow-[0_3px_0_var(--vg-card-edge)]",
                      keycardHintStyle,
                      markRingStyle,
                      clickable &&
                        "cursor-pointer hover:-translate-y-0.5 hover:border-vg-accent/80 active:translate-y-0.5",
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

              <div className="relative z-10 w-full flex items-center justify-between gap-1 min-h-[16px]">
                <div className="flex items-center gap-0.5 min-w-0 flex-wrap">
                  {color === "SPIKE" && (isRevealed || isIgl) && (
                    <Skull className="h-3.5 w-3.5 text-[#E8454E] shrink-0" />
                  )}
                  {visibleMarks.map((pid) => {
                    const label = (playerNameById.get(pid) ?? "?").slice(0, 6);
                    const isMine = pid === myId;
                    return (
                      <span
                        key={pid}
                        className={cn(
                          "px-1 py-0.5 rounded text-[8px] sm:text-[9px] font-display font-extrabold leading-none truncate max-w-[44px]",
                          isMine
                            ? isActiveAttack
                              ? "bg-vg-accent text-[#FAF7F0]"
                              : "bg-[#1D4ED8] text-[#FAF7F0]"
                            : isActiveAttack
                              ? "bg-vg-accent/20 text-vg-accent"
                              : "bg-vg-defense-bg text-vg-defense",
                        )}
                      >
                        {label}
                      </span>
                    );
                  })}
                  {extraMarkCount > 0 && (
                    <span className="px-1 py-0.5 rounded text-[8px] font-mono font-bold leading-none bg-vg-surface text-vg-ink-soft">
                      +{extraMarkCount}
                    </span>
                  )}
                </div>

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

              <div className="relative z-10 w-full flex items-center justify-center min-h-[20px]">
                {clickable && hasMarks ? (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onRevealCard(card.index);
                    }}
                    className={cn(
                      "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[10px] font-display font-black uppercase tracking-wider cursor-pointer transition hover:brightness-110 active:scale-95 shadow-sm",
                      isActiveAttack
                        ? "bg-vg-accent text-[#FAF7F0]"
                        : "bg-[#1D4ED8] text-[#FAF7F0]",
                    )}
                  >
                    <Lock className="h-2.5 w-2.5 shrink-0" />
                    <span>Lock</span>
                  </button>
                ) : (
                  <span
                    className={cn(
                      "text-[9px] font-bold uppercase tracking-wider leading-none flex items-center",
                      isRevealed
                        ? "opacity-90"
                        : color === "ATTACK"
                          ? "text-vg-accent"
                          : color === "DEFENSE"
                            ? "text-[#3B82F6]"
                            : color === "SPIKE"
                              ? "text-[#E8454E]"
                              : "text-vg-card-muted opacity-75",
                    )}
                  >
                    {isRevealed
                      ? color === "SPIKE"
                        ? "Spike"
                        : color === "NEUTRAL"
                          ? "Neutral"
                          : color === "ATTACK"
                            ? "Attack"
                            : "Defense"
                      : isIgl && color
                        ? color === "ATTACK"
                          ? "ATK"
                          : color === "DEFENSE"
                            ? "DEF"
                            : color === "SPIKE"
                              ? "SPIKE"
                              : "NEUTRAL"
                        : ""}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {isIgl && (
        <div className="mt-3 pt-2.5 border-t border-vg-line flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[11px] font-semibold text-vg-ink-muted">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-vg-accent" />
            <span>Attack</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#3B82F6]" />
            <span>Defense</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm border border-vg-line-strong bg-vg-card-frame" />
            <span>Neutral</span>
          </span>
          <span className="inline-flex items-center gap-1.5 text-vg-ink-soft">
            <Skull className="h-3 w-3 text-[#E8454E]" />
            <span>Spike (instant loss)</span>
          </span>
        </div>
      )}
    </div>
  );
}
