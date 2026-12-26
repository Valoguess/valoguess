"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Clock, Disc3, LogOut } from "lucide-react";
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
  const [deltas, setDeltas] = useState<
    Record<string, { value: number; key: number }>
  >({});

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
      }, 900);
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
    <header className="third-wheel-tray px-3 py-1.5 text-vg-ink select-none">
      <div className="flex flex-wrap lg:grid lg:grid-cols-[auto_1fr_auto] items-center justify-between gap-2 lg:gap-4">
        <div className="flex items-center gap-2.5 min-w-0 order-1">
          <button
            type="button"
            onClick={onLeave}
            className="flex items-center gap-1.5 px-2.5 py-1.5 token-btn-surface hover:bg-vg-accent hover:border-vg-accent hover:text-[#FAF7F0] text-xs font-semibold transition cursor-pointer shrink-0"
            title="Leave game"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Leave</span>
          </button>

          {game.status === "PLAYING" && state && (
            <span className="font-mono text-xs font-semibold text-vg-ink-muted tabular-nums shrink-0">
              Round {state.roundNumber}/{state.totalRounds}
            </span>
          )}
        </div>

        <div className="w-full lg:w-auto flex items-center justify-center gap-2 overflow-x-auto pb-0.5 lg:pb-0 order-3 lg:order-2">
          {game.players.map((player) => {
            const isThirdWheel =
              game.status !== "WAITING" && state?.thirdWheelId === player.id;
            const isMe = player.id === myId;
            const gs = state?.guesserStates[player.id];
            const solved =
              game.status === "PLAYING" &&
              state?.roundPhase === "ACTIVE" &&
              !isThirdWheel &&
              Boolean(gs?.solved);
            const delta = deltas[player.id];

            return (
              <div
                key={player.id}
                className={cn(
                  "relative flex items-center gap-2 px-2.5 py-1 rounded-lg border shrink-0 transition",
                  isThirdWheel
                    ? "bg-vg-brass/12 border-vg-brass/50"
                    : "bg-vg-surface-alt/40 border-vg-line",
                  isMe && !isThirdWheel && "border-vg-accent/50",
                )}
              >
                {isThirdWheel && (
                  <Disc3 className="h-3.5 w-3.5 text-vg-brass shrink-0" />
                )}
                {solved && (
                  <Check className="h-3.5 w-3.5 text-vg-mint shrink-0" />
                )}

                <span className="font-display text-xs font-bold text-vg-ink truncate max-w-[96px] sm:max-w-[130px]">
                  {player.name}
                </span>

                <div className="relative pl-2 border-l border-vg-line">
                  <span className="font-mono text-xs font-bold tabular-nums text-vg-ink">
                    {state?.scores[player.id] ?? player.score}
                  </span>
                  <AnimatePresence>
                    {delta && (
                      <motion.span
                        key={delta.key}
                        initial={{ opacity: 1, y: 4 }}
                        animate={{ opacity: 0, y: -14 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
                        className={cn(
                          "pointer-events-none absolute -top-2 -right-2 font-mono text-[10px] font-bold tabular-nums",
                          isThirdWheel ? "text-vg-brass" : "text-vg-mint",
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
              <Clock className="h-3 w-3" />
              <span>{formatSeconds(msLeft)}</span>
            </span>
          )}
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
