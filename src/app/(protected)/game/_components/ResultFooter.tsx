"use client";

import Link from "next/link";
import { RotateCcw, Loader2, ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";

interface ResultFooterProps {
  onBackToLobby: () => void;
  onRematch?: () => void;
  canRematch?: boolean;
  isRematching?: boolean;
  isHost?: boolean;
  hasOpponent?: boolean;
}

export function ResultFooter({
  onBackToLobby,
  onRematch,
  canRematch = false,
  isRematching = false,
  isHost = false,
  hasOpponent = false,
}: ResultFooterProps) {
  return (
    <footer className="h-16 sm:h-20 shrink-0 border-t border-vg-line bg-vg-rail px-4 py-2 sm:py-4 flex items-center justify-center gap-3 sm:gap-4 z-10">
      {hasOpponent && onRematch && (
        <button
          type="button"
          onClick={onRematch}
          disabled={!canRematch || isRematching}
          className={cn(
            "rounded-xl flex-1 sm:flex-initial flex items-center justify-center gap-2 py-2.5 px-5 sm:px-8 text-xs sm:text-sm font-display font-extrabold transition",
            canRematch && !isRematching
              ? "token-btn-red hover:bg-vg-accent-hover cursor-pointer active:translate-y-0.5"
              : "bg-vg-surface-alt border border-vg-line text-vg-ink-muted cursor-not-allowed",
          )}
        >
          {isRematching ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Dealing…</span>
            </>
          ) : (
            <>
              <RotateCcw className="h-4 w-4" />
              <span>{isHost ? "Play again" : "Waiting for host"}</span>
            </>
          )}
        </button>
      )}

      <Link
        href="/lobby"
        onClick={onBackToLobby}
        className="flex-1 sm:flex-initial flex items-center justify-center gap-2 py-2.5 px-5 sm:px-8 token-btn-surface hover:bg-vg-surface text-xs sm:text-sm font-semibold text-vg-ink transition cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to lobby</span>
      </Link>
    </footer>
  );
}
