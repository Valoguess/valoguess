"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Clock, Disc3, Flag, LogOut } from "lucide-react";
import { ThirdWheelGameDTO } from "@/types/thirdWheel";
import { serverNow } from "@/socket/clock";
import { usePartyStore } from "@/store/partyStore";
import { useAuthStore } from "@/store/authStore";
import { getPlayerBanner } from "@/consts";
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
  const party = usePartyStore((s) => s.party);
  const user = useAuthStore((s) => s.user);
  const [now, setNow] = useState(() => serverNow());
  const prevScoresRef = useRef<Record<string, number>>({});
  const deltaTimersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(
    new Map(),
  );
  const [deltas, setDeltas] = useState<
    Record<string, { value: number; key: number }>
  >({});

  useEffect(() => {
    prevScoresRef.current = {};
    setDeltas({});
    for (const timer of deltaTimersRef.current.values()) {
      clearTimeout(timer);
    }
    deltaTimersRef.current.clear();
  }, [game.id]);

  useEffect(() => {
    const timers = deltaTimersRef.current;
    return () => {
      for (const timer of timers.values()) {
        clearTimeout(timer);
      }
      timers.clear();
    };
  }, []);

  useEffect(() => {
    if (!state?.turnEndTime || game.status !== "PLAYING") return;
    const id = setInterval(() => setNow(serverNow()), 500);
    return () => clearInterval(id);
  }, [state?.turnEndTime, game.status]);

  useEffect(() => {
    const scores = state?.scores;
    if (!scores) return;

    const nextDeltas: Record<string, { value: number; key: number }> = {};
    let changed = false;
    const nowKey = Date.now();

    for (const player of game.players) {
      const next = scores[player.id] ?? 0;
      const prev = prevScoresRef.current[player.id];
      if (prev !== undefined && next > prev) {
        nextDeltas[player.id] = { value: next - prev, key: nowKey };
        changed = true;
      }
      prevScoresRef.current[player.id] = next;
    }

    if (changed) {
      setDeltas((current) => ({ ...current, ...nextDeltas }));
      for (const [playerId, delta] of Object.entries(nextDeltas)) {
        const existingTimer = deltaTimersRef.current.get(playerId);
        if (existingTimer) {
          clearTimeout(existingTimer);
        }
        const timer = setTimeout(() => {
          deltaTimersRef.current.delete(playerId);
          setDeltas((current) => {
            if (current[playerId]?.key !== delta.key) return current;
            const copy = { ...current };
            delete copy[playerId];
            return copy;
          });
        }, 900);
        deltaTimersRef.current.set(playerId, timer);
      }
    }
  }, [state?.scores, game.players]);

  const hasTimer =
    game.status === "PLAYING" &&
    state?.turnEndTime != null &&
    state.turnEndTime > 0;
  const msLeft = hasTimer ? (state!.turnEndTime as number) - now : 0;
  const isUrgent = hasTimer && msLeft <= 10_000;

  const isViewerGuesser =
    Boolean(myId) &&
    game.status !== "WAITING" &&
    state?.thirdWheelId !== myId;

  return (
    <header className="board-tray px-3 sm:px-5 py-2.5 sm:py-3 text-vg-ink select-none">
      <div className="flex flex-wrap lg:grid lg:grid-cols-[1fr_auto_1fr] items-center justify-between gap-2.5 lg:gap-4">
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 order-1">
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
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#E5A93C] text-[#1D1E20] font-mono text-xs font-black tabular-nums shrink-0">
                <Disc3 className="h-3.5 w-3.5 shrink-0" />
                <span>
                  Round {state.roundNumber}/{state.totalRounds}
                </span>
              </span>
              <span
                title={
                  game.settings.scoringMode === "SPLIT"
                    ? "Split scoring: Third Wheel gets +3 only if exactly 1 guesser solves"
                    : "Stump scoring: Third Wheel gets +2 per miss + 1 per clue survived"
                }
                className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-lg bg-vg-well border border-vg-line text-[11px] font-display font-extrabold uppercase tracking-wide text-vg-ink-soft shrink-0 cursor-help"
              >
                {game.settings.scoringMode === "SPLIT" ? "Split" : "Stump"}
              </span>
            </div>
          )}
        </div>

        <div className="w-full lg:w-auto flex items-center justify-start sm:justify-center gap-2 overflow-x-auto pb-0.5 lg:pb-0 order-3 lg:order-2">
          {game.players.map((player) => {
            const isThirdWheel =
              game.status !== "WAITING" && state?.thirdWheelId === player.id;
            const isMe = player.id === myId;
            const member = party?.members.find((m) => m.id === player.id);
            const bannerObj = getPlayerBanner(
              member?.banner ?? (isMe ? user?.banner : undefined),
            );
            const avatarSrc =
              member?.image ||
              (isMe ? user?.image : undefined) ||
              bannerObj.cardPath;

            const gs = state?.guesserStates[player.id];
            const solved =
              game.status === "PLAYING" &&
              state?.roundPhase === "ACTIVE" &&
              !isThirdWheel &&
              Boolean(gs?.solved);
            const passed =
              game.status === "PLAYING" &&
              state?.roundPhase === "ACTIVE" &&
              !isThirdWheel &&
              Boolean(gs?.passed);
            const delta = deltas[player.id];

            return (
              <div
                key={player.id}
                className="relative flex items-center gap-2 sm:gap-2.5 pl-1.5 pr-2 py-1 sm:pl-2 sm:pr-3 sm:py-1.5 rounded-xl border border-vg-line bg-vg-well/70 shrink-0 transition"
              >
                <div className="relative h-7 w-7 sm:h-8 sm:w-8 rounded-full overflow-hidden border border-vg-card-border shrink-0 bg-[#1D1E20]">
                  <img
                    src={avatarSrc}
                    alt={player.name}
                    className="h-full w-full object-cover object-top"
                  />
                </div>

                <div className="flex flex-col leading-none min-w-0">
                  <div className="flex items-center gap-1">
                    <span className="font-display text-xs sm:text-[13px] font-extrabold text-vg-ink truncate max-w-[72px] sm:max-w-[120px]">
                      {player.name}
                    </span>
                    {isThirdWheel && (
                      <Disc3 className="h-3 w-3 text-vg-brass shrink-0" />
                    )}
                  </div>
                  <div className="mt-1">
                    {isThirdWheel ? (
                      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[9px] font-display font-extrabold uppercase tracking-wide w-fit leading-none border bg-vg-brass/15 text-vg-brass border-vg-brass/35">
                        Third Wheel
                      </span>
                    ) : solved ? (
                      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[9px] font-display font-extrabold uppercase tracking-wide w-fit leading-none border bg-vg-mint-bg text-vg-mint border-vg-mint/35">
                        <Check className="h-2.5 w-2.5 stroke-[3]" />
                        Solved
                      </span>
                    ) : passed ? (
                      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[9px] font-display font-extrabold uppercase tracking-wide w-fit leading-none border bg-vg-accent/15 text-vg-accent border-vg-accent/35">
                        <Flag className="h-2.5 w-2.5" />
                        Passed
                      </span>
                    ) : isMe ? (
                      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[9px] font-display font-extrabold uppercase tracking-wide w-fit leading-none border bg-vg-mint-bg text-vg-mint border-vg-mint/35">
                        You
                      </span>
                    ) : isViewerGuesser ? (
                      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[9px] font-display font-extrabold uppercase tracking-wide w-fit leading-none border bg-vg-defense-bg text-vg-defense border-vg-defense/35">
                        Rival
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[9px] font-display font-extrabold uppercase tracking-wide w-fit leading-none border bg-vg-defense-bg text-vg-defense border-vg-defense/35">
                        Guesser
                      </span>
                    )}
                  </div>
                </div>

                <div className="relative ml-0.5">
                  <span className="inline-flex items-center justify-center px-1.5 sm:px-2 py-0.5 rounded-md bg-vg-surface border border-vg-line/70 font-mono text-xs sm:text-sm font-black tabular-nums text-vg-ink min-w-[26px] sm:min-w-[28px]">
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

        <div className="flex items-center justify-end gap-2 order-2 lg:order-3 shrink-0">
          {hasTimer && (
            <span
              className={cn(
                "inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border font-mono text-xs font-bold tabular-nums",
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
