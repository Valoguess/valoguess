"use client";

import { ArrowLeft, RotateCcw, Skull, Trophy } from "lucide-react";
import { CalloutsGameDTO } from "@/types/callouts";
import { cn } from "@/lib/utils";

interface CalloutsResultBannerProps {
  game: CalloutsGameDTO;
  isHost: boolean;
  onRematch: () => void;
  onBackToLobby: () => void;
}

export function CalloutsResultBanner({
  game,
  isHost,
  onRematch,
  onBackToLobby,
}: CalloutsResultBannerProps) {
  const result = game.state?.result;
  if (!result) return null;

  const isAttackWin = result.winnerTeam === "ATTACK";
  const reasonLabel =
    result.reason === "SPIKE"
      ? "Spike detonated!"
      : result.reason === "FORFEIT"
        ? "Other team left the match."
        : "All team cards revealed.";

  return (
    <div
      className={cn(
        "board-tray p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 border-2",
        isAttackWin ? "border-vg-accent" : "border-vg-defense",
      )}
    >
      <div className="flex items-center gap-3.5 text-center sm:text-left">
        <div
          className={cn(
            "h-12 w-12 rounded-xl flex items-center justify-center shrink-0",
            result.reason === "SPIKE"
              ? "bg-[#111316] text-[#E8454E] border border-[#E8454E]"
              : isAttackWin
                ? "bg-vg-accent text-[#FAF7F0]"
                : "bg-[#1D4ED8] text-[#FAF7F0]",
          )}
        >
          {result.reason === "SPIKE" ? (
            <Skull className="h-6 w-6" />
          ) : (
            <Trophy className="h-6 w-6" />
          )}
        </div>
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-black tracking-tight text-vg-ink">
            {isAttackWin ? "Attack wins!" : "Defense wins!"}
          </h2>
          <p className="text-xs sm:text-sm text-vg-ink-muted font-medium">
            {reasonLabel} Full keycard revealed below.
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2.5 shrink-0 w-full sm:w-auto">
        {isHost && (
          <button
            type="button"
            onClick={onRematch}
            className="flex-1 sm:flex-initial h-10 px-5 token-btn-red hover:bg-vg-accent-hover text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Play again (rotate IGLs)</span>
          </button>
        )}
        <button
          type="button"
          onClick={onBackToLobby}
          className="flex-1 sm:flex-initial h-10 px-4 token-btn-surface hover:bg-vg-surface text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Lobby</span>
        </button>
      </div>
    </div>
  );
}
