"use client";

import { useEffect, useState } from "react";
import { LogOut, Clock, Crown } from "lucide-react";
import { CalloutsGameDTO } from "@/types/callouts";
import { serverNow } from "@/socket/clock";
import { ThemeToggle } from "@/components/ThemeToggle";
import { cn } from "@/lib/utils";

interface CalloutsHeaderProps {
  game: CalloutsGameDTO;
  myId?: string;
  onLeave: () => void;
}

function formatSeconds(msLeft: number): string {
  const totalSec = Math.max(0, Math.ceil(msLeft / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function CalloutsHeader({ game, myId, onLeave }: CalloutsHeaderProps) {
  const state = game.state;
  const [now, setNow] = useState(() => serverNow());

  useEffect(() => {
    if (!state?.turnEndTime || game.status !== "PLAYING") return;
    const id = setInterval(() => setNow(serverNow()), 250);
    return () => clearInterval(id);
  }, [state?.turnEndTime, game.status]);

  const attackLeft = state?.attackRemaining ?? 0;
  const defenseLeft = state?.defenseRemaining ?? 0;
  const activeTeam = state?.activeTeam ?? "ATTACK";
  const phase = state?.phase ?? "CLUE";
  const me = game.players.find((p) => p.id === myId);
  const myTeam = me?.team;
  const isMyAttack = myTeam === "ATTACK";
  const isMyDefense = myTeam === "DEFENSE";

  const hasTimer =
    game.status === "PLAYING" &&
    state?.turnEndTime != null &&
    state.turnEndTime > 0;
  const msLeft = hasTimer ? (state!.turnEndTime as number) - now : 0;

  return (
    <header className="board-tray px-3 sm:px-4 py-2.5 text-vg-ink select-none">
      <div className="flex flex-wrap sm:grid sm:grid-cols-[auto_1fr_auto] items-center justify-between gap-2.5 sm:gap-4">
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 order-1">
          <button
            type="button"
            onClick={onLeave}
            className="flex items-center gap-1.5 px-2.5 py-1.5 token-btn-surface hover:bg-vg-accent hover:border-vg-accent hover:text-[#FAF7F0] text-xs font-semibold transition cursor-pointer shrink-0"
            title="Leave Callouts"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Leave</span>
          </button>

          {me && (
            <span
              className={cn(
                "inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-display font-black uppercase tracking-wide shrink-0",
                isMyAttack
                  ? "bg-vg-accent text-[#FAF7F0]"
                  : "bg-[#1D4ED8] text-[#FAF7F0]",
              )}
            >
              {me.role === "IGL" && (
                <Crown className="h-3 w-3 text-[#E5A93C] shrink-0" />
              )}
              <span>
                {isMyAttack ? "Attack" : "Defense"} ·{" "}
                {me.role === "IGL" ? "IGL" : "Operative"}
              </span>
            </span>
          )}
        </div>

        <div className="w-full sm:w-auto flex items-center justify-center gap-2 sm:gap-3 order-3 sm:order-2 min-w-0">
          <div
            className={cn(
              "flex items-center gap-2 px-3 py-1.5 rounded-xl border transition shrink-0",
              game.status === "PLAYING" && activeTeam === "ATTACK"
                ? "border-vg-accent bg-vg-accent/14"
                : "border-vg-line bg-vg-surface/70",
              isMyAttack && "ring-1 ring-vg-accent/55",
            )}
          >
            <span className="h-2 w-2 rounded-full bg-vg-accent shrink-0" />
            <span className="font-display text-xs sm:text-[13px] font-black tracking-tight text-vg-ink uppercase">
              Attack
            </span>
            {game.status !== "WAITING" && (
              <span className="font-mono text-sm sm:text-base font-bold text-vg-accent tabular-nums">
                {attackLeft}
              </span>
            )}
          </div>

          <div className="flex flex-col items-center justify-center min-w-[104px] sm:min-w-[136px] text-center px-1">
            {game.status === "PLAYING" ? (
              <>
                <span
                  className={cn(
                    "text-[11px] font-display font-extrabold uppercase tracking-wide whitespace-nowrap",
                    activeTeam === "ATTACK"
                      ? "text-vg-accent"
                      : "text-vg-defense",
                  )}
                >
                  {activeTeam === "ATTACK" ? "Attack" : "Defense"}{" "}
                  {phase === "CLUE" ? "Clue" : "Guess"}
                </span>
                {hasTimer ? (
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 font-mono text-xs font-bold tabular-nums leading-tight mt-0.5",
                      msLeft < 10000 ? "text-vg-accent" : "text-vg-ink-soft",
                    )}
                  >
                    <Clock className="h-3 w-3 shrink-0" />
                    {formatSeconds(msLeft)}
                  </span>
                ) : (
                  <span className="text-[11px] font-medium text-vg-ink-muted leading-tight mt-0.5">
                    Callouts
                  </span>
                )}
              </>
            ) : (
              <span className="text-xs font-display font-bold text-vg-ink-muted whitespace-nowrap">
                {game.status === "WAITING" ? "Team setup" : "Match finished"}
              </span>
            )}
          </div>

          <div
            className={cn(
              "flex items-center gap-2 px-3 py-1.5 rounded-xl border transition shrink-0",
              game.status === "PLAYING" && activeTeam === "DEFENSE"
                ? "border-vg-defense bg-vg-defense-bg"
                : "border-vg-line bg-vg-surface/70",
              isMyDefense && "ring-1 ring-vg-defense/55",
            )}
          >
            {game.status !== "WAITING" && (
              <span className="font-mono text-sm sm:text-base font-bold text-vg-defense tabular-nums">
                {defenseLeft}
              </span>
            )}
            <span className="font-display text-xs sm:text-[13px] font-black tracking-tight text-vg-ink uppercase">
              Defense
            </span>
            <span className="h-2 w-2 rounded-full bg-vg-defense shrink-0" />
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 order-2 sm:order-3 shrink-0">
          <ThemeToggle className="hidden sm:flex shrink-0" />
        </div>
      </div>
    </header>
  );
}
