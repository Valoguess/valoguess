"use client";

import { useState } from "react";
import { Send, SkipForward } from "lucide-react";
import { CalloutsGameDTO } from "@/types/callouts";
import { cn } from "@/lib/utils";

interface CalloutsClueBarProps {
  game: CalloutsGameDTO;
  myId?: string;
  onGiveClue: (word: string, count: number) => void;
  onEndTurn: () => void;
}

export function CalloutsClueBar({
  game,
  myId,
  onGiveClue,
  onEndTurn,
}: CalloutsClueBarProps) {
  const [word, setWord] = useState("");
  const [count, setCount] = useState(2);

  const state = game.state;
  if (!state || game.status !== "PLAYING") return null;

  const me = game.players.find((p) => p.id === myId);
  const isMyTeam = me?.team === state.activeTeam;
  const isIgl = me?.role === "IGL";
  const isActiveAttack = state.activeTeam === "ATTACK";
  const teamLabel = isActiveAttack ? "Attack" : "Defense";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = word.trim();
    if (!cleaned || /\s/.test(cleaned)) return;
    onGiveClue(cleaned, count);
    setWord("");
  };

  if (state.phase === "CLUE") {
    if (isMyTeam && isIgl) {
      return (
        <form
          onSubmit={handleSubmit}
          className={cn(
            "board-tray p-3.5 sm:p-4 flex flex-col gap-2.5 border-2",
            isActiveAttack ? "border-vg-accent/70" : "border-[#3B82F6]/70",
          )}
        >
          <div className="flex items-center justify-between gap-2">
            <span
              className={cn(
                "px-2.5 py-1 rounded-md text-[11px] font-display font-black uppercase tracking-wide",
                isActiveAttack
                  ? "bg-vg-accent text-[#FAF7F0]"
                  : "bg-[#1D4ED8] text-[#FAF7F0]",
              )}
            >
              Your turn · Give a 1-word clue
            </span>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <input
              type="text"
              value={word}
              onChange={(e) => setWord(e.target.value.replace(/\s+/g, ""))}
              maxLength={24}
              placeholder="One-word clue (e.g. Flash)"
              className={cn(
                "flex-1 h-10 px-3.5 rounded-lg bg-vg-canvas border border-vg-line-strong text-sm font-bold text-vg-ink placeholder:text-vg-ink-muted focus:outline-none uppercase tracking-wide",
                isActiveAttack
                  ? "focus:border-vg-accent"
                  : "focus:border-[#3B82F6]",
              )}
            />

            <select
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
              className={cn(
                "h-10 px-3 rounded-lg bg-vg-canvas border border-vg-line-strong text-sm font-mono font-bold text-vg-ink focus:outline-none cursor-pointer",
                isActiveAttack
                  ? "focus:border-vg-accent"
                  : "focus:border-[#3B82F6]",
              )}
              aria-label="Number of matching cards"
            >
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                <option key={n} value={n}>
                  {n === 0 ? "0 (∞)" : n}
                </option>
              ))}
            </select>

            <button
              type="submit"
              disabled={!word.trim()}
              className={cn(
                "h-10 px-5 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed transition",
                isActiveAttack
                  ? "token-btn-red hover:bg-vg-accent-hover"
                  : "bg-[#1D4ED8] hover:bg-[#1E40AF] text-[#FAF7F0] rounded-lg shadow-[0_2px_0_#172554]",
              )}
            >
              <Send className="h-3.5 w-3.5" />
              <span>Send clue</span>
            </button>
          </div>
        </form>
      );
    }

    return (
      <div className="rounded-xl border border-vg-line bg-vg-surface/60 px-4 py-2.5 flex items-center justify-center gap-2 text-xs sm:text-sm font-medium text-vg-ink-muted">
        <span
          className={cn(
            "h-2 w-2 rounded-full animate-pulse shrink-0",
            isActiveAttack ? "bg-vg-accent" : "bg-vg-defense",
          )}
        />
        <span>
          {isMyTeam ? (
            <>
              Waiting for <strong className="text-vg-ink">your IGL</strong> to send a clue…
            </>
          ) : (
            <>
              Waiting for <strong className="text-vg-ink">{teamLabel} IGL</strong> to send a clue…
            </>
          )}
        </span>
      </div>
    );
  }

  const clue = state.currentClue;
  const isMyGuessTurn = isMyTeam && !isIgl;
  const canEndTurn = isMyGuessTurn && state.guessesMadeThisTurn >= 1;

  return (
    <div
      className={cn(
        "board-tray px-4 py-3 flex flex-wrap items-center justify-between gap-3",
        isMyGuessTurn
          ? cn(
              "border-2",
              isActiveAttack ? "border-vg-accent/70" : "border-[#3B82F6]/70",
            )
          : "border border-vg-line bg-vg-surface/80",
      )}
    >
      <div className="flex items-center gap-3 min-w-0">
        <span
          className={cn(
            "px-2.5 py-1 rounded-md text-[11px] font-display font-black uppercase tracking-wide shrink-0",
            isActiveAttack
              ? "bg-vg-accent text-[#FAF7F0]"
              : "bg-[#1D4ED8] text-[#FAF7F0]",
          )}
        >
          {teamLabel} clue
        </span>

        <div className="flex items-center gap-2 min-w-0">
          <span className="font-display text-xl sm:text-2xl font-black tracking-tight text-vg-ink uppercase truncate">
            {clue?.word ?? "—"}
          </span>
          <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-md bg-[#E5A93C] text-[#1D1E20] font-mono text-sm font-bold tabular-nums shrink-0">
            {clue?.count === 0 ? "∞" : clue?.count}
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
        {isMyGuessTurn ? (
          <span
            className={cn(
              "px-2.5 py-1 rounded-full text-[11px] font-bold",
              isActiveAttack
                ? "bg-vg-accent/15 text-vg-accent"
                : "bg-vg-defense-bg text-vg-defense",
            )}
          >
            Click a card to mark, then Lock to flip
          </span>
        ) : (
          <span className="text-xs font-medium text-vg-ink-muted">
            {isMyTeam && isIgl
              ? "Your Operatives are guessing…"
              : `${teamLabel} is guessing…`}
          </span>
        )}

        <span className="text-xs font-mono font-bold text-vg-ink-muted tabular-nums">
          {state.guessesLeft === -1
            ? "Unlimited"
            : `${state.guessesLeft} left`}
        </span>

        {isMyGuessTurn && (
          <button
            type="button"
            disabled={!canEndTurn}
            onClick={onEndTurn}
            className={cn(
              "h-9 px-3.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition",
              canEndTurn
                ? "token-btn-surface hover:bg-vg-surface cursor-pointer"
                : "border border-vg-line bg-vg-surface-alt/50 text-vg-ink-muted cursor-not-allowed",
            )}
            title={
              canEndTurn
                ? "Pass turn to the other team"
                : "Flip at least 1 card first"
            }
          >
            <SkipForward className="h-3.5 w-3.5" />
            <span>End turn</span>
          </button>
        )}
      </div>
    </div>
  );
}
