"use client";

import { Crosshair, MessageSquare, MinusCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface FreeformTurnPanelProps {
  onConsumeNo: () => void;
  onOpenGuessModal: () => void;
  opponentName: string;
  nosRemaining: number;
  guessesRemaining: number;
  opponentNosRemaining?: number;
  opponentGuessesRemaining?: number;
  isConsumingNo?: boolean;
}

export function FreeformTurnPanel({
  onConsumeNo,
  onOpenGuessModal,
  opponentName,
  nosRemaining,
  guessesRemaining,
  opponentNosRemaining,
  opponentGuessesRemaining,
  isConsumingNo = false,
}: FreeformTurnPanelProps) {
  const hasNosLeft = nosRemaining === -1 || nosRemaining > 0;
  const hasGuessesLeft = guessesRemaining === -1 || guessesRemaining > 0;
  const formatCount = (n?: number) => (n === -1 ? "∞" : String(n ?? 0));

  return (
    <div className="flex flex-col board-tray text-vg-ink p-4 sm:p-5 relative min-h-[190px] justify-between mb-1 select-none">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-vg-line pb-3">
        <div className="flex items-center gap-2">
          <h2 className="font-display text-base font-black tracking-tight">
            Freeform duel
          </h2>
          <span className="text-[11px] font-bold bg-vg-mint-bg text-vg-mint px-2 py-0.5 rounded-full">
            Voice / chat
          </span>
        </div>

        <div className="flex items-center gap-3 text-xs font-mono font-bold tabular-nums">
          <span className="text-vg-ink-muted">
            No&apos;s:{" "}
            <span className={cn(hasNosLeft ? "text-vg-mint" : "text-vg-accent")}>
              {formatCount(nosRemaining)}
            </span>
          </span>
          <span className="text-vg-line-strong">·</span>
          <span className="text-vg-ink-muted">
            Guesses:{" "}
            <span className={cn(hasGuessesLeft ? "text-vg-ink" : "text-vg-accent")}>
              {formatCount(guessesRemaining)}
            </span>
          </span>
        </div>
      </div>

      <div className="my-auto py-4 text-center flex flex-col items-center">
        <h3 className="font-display text-xl sm:text-2xl font-black text-vg-ink tracking-tight">
          Ask questions freely
        </h3>
        <p className="text-xs sm:text-sm text-vg-ink-muted max-w-lg mx-auto font-body leading-relaxed mt-1.5 mb-3">
          Ask <span className="text-vg-ink font-semibold">{opponentName}</span> over voice or party chat.
          Tap &ldquo;Opponent said No&rdquo; whenever they rule something out, then flip down your tiles!
        </p>

        <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-mono font-semibold">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-vg-well/70 border border-vg-line tabular-nums">
            <span className="text-vg-ink-muted">You:</span>
            <span className="text-vg-mint">{formatCount(nosRemaining)} No&apos;s</span>
            <span className="text-vg-ink/25">/</span>
            <span className="text-vg-ink">{formatCount(guessesRemaining)} guesses</span>
          </div>

          {(opponentNosRemaining != null || opponentGuessesRemaining != null) && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-vg-well/70 border border-vg-line tabular-nums">
              <span className="text-vg-ink-muted">{opponentName}:</span>
              <span className="text-vg-accent">{formatCount(opponentNosRemaining)} No&apos;s</span>
              <span className="text-vg-ink/25">/</span>
              <span className="text-vg-ink">{formatCount(opponentGuessesRemaining)} guesses</span>
            </div>
          )}
        </div>
      </div>

      <div className="border-t border-vg-line pt-3 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="text-xs font-medium text-vg-ink-muted flex items-center justify-center sm:justify-start gap-1.5">
          <MessageSquare className="h-3.5 w-3.5 text-vg-accent" />
          <span>Press Enter for party chat</span>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <button
            type="button"
            onClick={onConsumeNo}
            disabled={!hasNosLeft || isConsumingNo}
            className={cn(
              "flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition cursor-pointer",
              hasNosLeft
                ? "token-btn-surface hover:bg-[#E5A93C] hover:border-[#B07712] hover:text-[#1D1E20]"
                : "border border-vg-line bg-vg-surface-alt/50 text-vg-ink-muted cursor-not-allowed",
            )}
          >
            <MinusCircle className="h-3.5 w-3.5" />
            <span>Opponent said No ({formatCount(nosRemaining)})</span>
          </button>

          <button
            type="button"
            onClick={onOpenGuessModal}
            disabled={!hasGuessesLeft}
            className={cn(
              "flex items-center justify-center gap-2 px-5 py-2 rounded-lg text-xs font-bold transition cursor-pointer",
              hasGuessesLeft
                ? "token-btn-red hover:bg-vg-accent-hover"
                : "border border-vg-line bg-vg-surface-alt/50 text-vg-ink-muted cursor-not-allowed",
            )}
          >
            <Crosshair className="h-3.5 w-3.5" />
            <span>Final guess</span>
          </button>
        </div>
      </div>
    </div>
  );
}
