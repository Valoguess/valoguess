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
    <footer className="h-16 sm:h-20 shrink-0 border-t-2 border-[#0F1923] bg-[#0F1923] px-4 py-2 sm:py-4 flex items-center justify-center gap-3 sm:gap-4 z-10">
      {hasOpponent && onRematch && (
        <button
          type="button"
          onClick={onRematch}
          disabled={!canRematch || isRematching}
          className={cn(
            "rounded-xs flex-1 sm:flex-initial flex items-center justify-center gap-2 py-2.5 px-5 sm:px-8 text-xs sm:text-sm font-valorant font-extrabold uppercase tracking-widest transition border-2",
            canRematch && !isRematching
              ? "bg-[#FF4655] hover:bg-[#e03847] border-[#FF4655] text-white cursor-pointer active:translate-y-0.5"
              : "bg-[#1B2733] border-[#ECE8E1]/20 text-[#ECE8E1]/65 cursor-not-allowed",
          )}
        >
          {isRematching ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Starting...</span>
            </>
          ) : (
            <>
              <RotateCcw className="h-4 w-4" />
              <span>{isHost ? "Rematch" : "Waiting for Host"}</span>
            </>
          )}
        </button>
      )}

      <Link
        href="/lobby"
        onClick={onBackToLobby}
        className="flex-1 sm:flex-initial flex items-center justify-center gap-2 rounded-xs border-2 border-[#ECE8E1]/25 bg-[#1B2733] hover:bg-[#223140] hover:border-[#ECE8E1]/50 py-2.5 px-5 sm:px-8 text-xs sm:text-sm font-display font-bold uppercase tracking-wider text-white transition cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Lobby</span>
      </Link>
    </footer>
  );
}
