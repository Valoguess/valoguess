"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Clock, Disc3, LogOut, Check, X } from "lucide-react";
import { ThirdWheelGameDTO } from "@/types/thirdWheel";
import { serverNow } from "@/socket/clock";
import { ThemeToggle } from "@/components/ThemeToggle";
import { cn } from "@/lib/utils";

interface ThirdWheelHeaderProps {
  game: ThirdWheelGameDTO;
  myId?: string;
  onLeave: () => void;
}

function formatSeconds(msLeft: number): string {
  const totalSec = Math.max(0, Math.ceil(msLeft / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function ThirdWheelHeader({
  game,
  myId,
  onLeave,
}: ThirdWheelHeaderProps) {
  const state = game.state;
  const [now, setNow] = useState(() => serverNow());
  const prevScoresRef = useRef<Record<string, number>>({});
  const [deltas, setDeltas] = useState<Record<string, { value: number; key: number }>>({});

  useEffect(() => {
    if (!state?.turnEndTime || game.status !== "PLAYING") return;
    const id = setInterval(() => setNow(serverNow()), 250);
    return () => clearInterval(id);
  }, [state?.turnEndTime, game.status]);

  useEffect(() => {
    const scores = state?.scores;
    if (!scores) return;

    const nextDeltas: Record<string, { value: number; key: number }> = {};
    let changed = false;

    for (const player of game.players) {
      const next = scores[player.id] ?? 0;
      const prev = prevScoresRef.current[player.id];
      if (prev !== undefined && next > prev) {
        nextDeltas[player.id] = { value: next - prev, key: Date.now() };
        changed = true;
      }
      prevScoresRef.current[player.id] = next;
    }

    if (changed) {
      setDeltas((current) => ({ ...current, ...nextDeltas }));
      const timeout = setTimeout(() => {
        setDeltas((current) => {
          const copy = { ...current };
          for (const id of Object.keys(nextDeltas)) {
            if (copy[id]?.key === nextDeltas[id]?.key) {
              delete copy[id];
            }
          }
          return copy;
        });
      }, 950);
      return () => clearTimeout(timeout);
    }
  }, [state?.scores, game.players]);

  const hasTimer =
    game.status === "PLAYING" &&
    state?.turnEndTime != null &&
    state.turnEndTime > 0;
  const msLeft = hasTimer ? (state!.turnEndTime as number) - now : 0;
  const isUrgent = hasTimer && msLeft <= 10_000;

  return (
    <header className="board-tray px-3 py-1.5 sm:py-2 text-vg-ink select-none">
      <div className="flex flex-wrap lg:grid lg:grid-cols-[auto_1fr_auto] items-center justify-between gap-2 lg:gap-3">
        <div className="flex items-center gap-2 min-w-0 order-1">
          <button
            type="button"
            onClick={onLeave}
            className="flex items-center gap-1.5 px-2.5 py-1.5 token-btn-surface hover:bg-vg-accent hover:border-vg-accent hover:text-[#FAF7F0] text-xs font-semibold transition cursor-pointer shrink-0"
            title="Leave Third Wheel"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Leave</span>
          </button>

          {game.status === "PLAYING" && state && (
            <span className="inline-flex items-center px-2 py-1 rounded-lg bg-vg-well border border-vg-line text-xs font-mono font-bold tabular-nums text-vg-ink shrink-0">
              R{state.roundNumber}/{state.totalRounds}
            </span>
          )}

          <span className="hidden md:inline-flex items-center px-2 py-1 rounded-lg bg-vg-brass/18 border border-vg-brass/40 text-[10px] font-display font-black uppercase tracking-wide text-vg-ink shrink-0">
            {game.settings.scoringMode === "SPLIT" ? "Split" : "Stump"}
          </span>
        </div>

        <div className="w-full lg:w-auto flex items-center justify-center gap-1.5 sm:gap-2 overflow-x-auto pb-0.5 lg:pb-0 order-3 lg:order-2">
          {game.players.map((player) => {
            const isThirdWheel =
              game.status !== "WAITING" && state?.thirdWheelId === player.id;
            const isMe = player.id === myId;
            const gs = state?.guesserStates[player.id];
            const showStatus =
              game.status === "PLAYING" &&
              state?.roundPhase === "ACTIVE" &&
              !isThirdWheel &&
              gs;
            const delta = deltas[player.id];

            return (
              <div
                key={player.id}
                className={cn(
                  "group relative flex items-center gap-2 px-2.5 py-1 rounded-xl border transition shrink-0",
                  isThirdWheel
                    ? "bg-vg-brass/15 border-vg-brass/65"
                    : "bg-vg-surface-alt/50 border-vg-line",
                  isMe && !isThirdWheel && "ring-1 ring-vg-accent/55",
                )}
              >
                {isThirdWheel && (
                  <Disc3 className="h-3.5 w-3.5 text-vg-brass shrink-0 transition-transform duration-500 group-hover:rotate-180" />
                )}

                <div className="flex flex-col leading-none min-w-0">
                  <span className="font-display text-xs font-black text-vg-ink truncate max-w-[84px] sm:max-w-[116px]">
                    {player.name}
                    {isMe ? " · You" : ""}
                  </span>
                  {showStatus && (
                    <span
                      className={cn(
                        "inline-flex items-center gap-0.5 text-[10px] font-semibold mt-0.5",
                        gs.solved
                          ? "text-vg-mint"
                          : gs.passed || gs.guessesRemaining <= 0
                            ? "text-vg-accent"
                            : "text-vg-ink-muted",
                      )}
                    >
                      {gs.solved ? (
                        <>
                          <Check className="h-2.5 w-2.5" />
                          <span>Solved</span>
                        </>
                      ) : gs.passed ? (
                        <span>Passed</span>
                      ) : gs.guessesRemaining <= 0 ? (
                        <>
                          <X className="h-2.5 w-2.5" />
                          <span>Out</span>
                        </>
                      ) : (
                        <span>Thinking</span>
                      )}
                    </span>
                  )}
                  {game.status === "PLAYING" && isThirdWheel && (
                    <span className="text-[10px] font-semibold text-vg-brass mt-0.5">
                      Third Wheel
                    </span>
                  )}
                </div>

                <div className="relative pl-2 border-l border-vg-line">
                  <span className="font-mono text-sm font-black tabular-nums text-vg-ink">
                    {state?.scores[player.id] ?? player.score}
                  </span>
                  <AnimatePresence>
                    {delta && (
                      <motion.span
                        key={delta.key}
                        initial={{ opacity: 1, y: 4, scale: 0.9 }}
                        animate={{ opacity: 0, y: -18, scale: 1.05 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
                        className={cn(
                          "pointer-events-none absolute -top-2 -right-2 font-mono text-[11px] font-black tabular-nums px-1 rounded",
                          isThirdWheel
                            ? "text-vg-brass"
                            : "text-vg-mint",
                        )}
                      >
                        +{delta.value}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex items-center gap-2 order-2 lg:order-3 shrink-0">
          {hasTimer && (
            <span
              className={cn(
                "inline-flex items-center gap-1 px-2 py-1 rounded-lg border font-mono text-xs font-bold tabular-nums",
                isUrgent
                  ? "bg-vg-accent text-[#FAF7F0] border-vg-accent"
                  : "bg-vg-well border-vg-line text-vg-ink",
              )}
            >
              <Clock className="h-3.5 w-3.5" />
              <span>{formatSeconds(msLeft)}</span>
            </span>
          )}
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
