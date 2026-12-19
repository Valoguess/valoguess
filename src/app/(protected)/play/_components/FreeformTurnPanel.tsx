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
    <div className="flex flex-col border-2 border-vg-line-strong bg-vg-surface text-vg-ink p-4 sm:p-5 rounded-xs relative min-h-[190px] justify-between mb-1 select-none">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-vg-line pb-3">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-vg-mint text-white dark:text-[#0F1923]" />
          <span className="font-valorant text-sm font-extrabold tracking-wider uppercase">
            Freeform Duel
          </span>
          <span className="text-xs font-display font-bold bg-[#0F1923] text-[#3CF2C4] px-2 py-0.5 rounded-xs uppercase">
            Voice / Chat
          </span>
        </div>

        <div className="flex items-center gap-3 text-xs font-mono font-bold tabular-nums">
          <span className="text-vg-ink-muted">
            No&apos;s:{" "}
            <span className={cn(hasNosLeft ? "text-vg-mint" : "text-[#FF4655]")}>
              {formatCount(nosRemaining)}
            </span>
          </span>
          <span className="text-vg-ink/20">|</span>
          <span className="text-vg-ink-muted">
            Guesses:{" "}
            <span className={cn(hasGuessesLeft ? "text-vg-ink" : "text-[#FF4655]")}>
              {formatCount(guessesRemaining)}
            </span>
          </span>
        </div>
      </div>

      <div className="my-auto py-4 text-center flex flex-col items-center">
        <h2 className="font-valorant text-xl sm:text-2xl font-black text-vg-ink tracking-wider uppercase">
          Ask Questions Freely
        </h2>
        <p className="text-xs sm:text-sm text-vg-ink-muted max-w-lg mx-auto font-body leading-relaxed mt-1.5 mb-3">
          Interrogate <span className="text-vg-ink font-bold">{opponentName}</span> over voice or party chat.
          Tap &ldquo;Opponent Said No&rdquo; whenever they rule out a question, then lock in your guess!
        </p>

        <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-mono font-bold">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xs bg-vg-canvas border border-vg-line tabular-nums">
            <span className="text-vg-ink-muted">YOU:</span>
            <span className="text-vg-mint">{formatCount(nosRemaining)} NOs</span>
            <span className="text-vg-ink/25">/</span>
            <span className="text-vg-ink">{formatCount(guessesRemaining)} GUESSES</span>
          </div>

          {(opponentNosRemaining != null || opponentGuessesRemaining != null) && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xs bg-vg-canvas border border-vg-line tabular-nums">
              <span className="text-vg-ink-muted">{opponentName.toUpperCase()}:</span>
              <span className="text-[#FF4655]">{formatCount(opponentNosRemaining)} NOs</span>
              <span className="text-vg-ink/25">/</span>
              <span className="text-vg-ink">{formatCount(opponentGuessesRemaining)} GUESSES</span>
            </div>
          )}
        </div>
      </div>

      <div className="border-t-2 border-vg-line pt-3 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="text-xs font-display font-bold uppercase tracking-wider text-vg-ink-muted flex items-center justify-center sm:justify-start gap-1.5">
          <MessageSquare className="h-3.5 w-3.5 text-[#FF4655]" />
          <span>Press Enter for Party Chat</span>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <button
            type="button"
            onClick={onConsumeNo}
            disabled={!hasNosLeft || isConsumingNo}
            className={cn(
              "flex items-center justify-center gap-2 px-4 py-2 rounded-xs border-2 font-display text-xs font-bold uppercase tracking-wider transition cursor-pointer",
              hasNosLeft
                ? "border-vg-line-strong bg-vg-canvas hover:bg-amber-400 hover:text-[#0F1923] hover:border-amber-400 text-vg-ink"
                : "border-vg-line bg-vg-surface-alt/50 text-vg-ink-muted cursor-not-allowed",
            )}
          >
            <MinusCircle className="h-3.5 w-3.5" />
            <span>Opponent Said No ({formatCount(nosRemaining)})</span>
          </button>

          <button
            type="button"
            onClick={onOpenGuessModal}
            disabled={!hasGuessesLeft}
            className={cn(
              "flex items-center justify-center gap-2 px-5 py-2 rounded-xs border-2 font-valorant text-xs font-extrabold uppercase tracking-widest transition cursor-pointer",
              hasGuessesLeft
                ? "border-vg-line-strong bg-[#FF4655] hover:bg-[#e03847] text-white"
                : "border-vg-line bg-vg-surface-alt/50 text-vg-ink-muted cursor-not-allowed",
            )}
          >
            <Crosshair className="h-3.5 w-3.5" />
            <span>Final Guess</span>
          </button>
        </div>
      </div>
    </div>
  );
}
