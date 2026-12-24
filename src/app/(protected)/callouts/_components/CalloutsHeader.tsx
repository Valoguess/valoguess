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
    <header className="border-b border-vg-line bg-vg-rail text-vg-ink shrink-0 select-none">
      {myTeam && (
        <div
          className={cn(
            "h-[3px] w-full",
            isMyAttack ? "bg-vg-accent" : "bg-[#1D4ED8]",
          )}
        />
      )}
      <div className="max-w-[1600px] mx-auto px-2.5 sm:px-6 py-2 sm:py-3 flex flex-wrap sm:grid sm:grid-cols-[1fr_auto_1fr] items-center justify-between gap-2 sm:gap-5">
        <div className="flex items-center gap-2.5 sm:gap-4 min-w-0">
          <button
            type="button"
            onClick={onLeave}
            className="flex items-center gap-1.5 px-2.5 py-1.5 token-btn-surface hover:bg-vg-accent hover:border-vg-accent hover:text-[#FAF7F0] text-xs font-semibold transition cursor-pointer shrink-0"
            title="Leave Callouts"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Leave</span>
          </button>

          <div
            className={cn(
              "flex items-center gap-2.5 px-3 py-1.5 rounded-xl border transition",
              game.status === "PLAYING" && activeTeam === "ATTACK"
                ? "border-vg-accent bg-vg-accent/14"
                : "border-vg-line bg-vg-surface/70",
              isMyAttack && "ring-1 ring-vg-accent/60",
            )}
          >
            <span className="h-2.5 w-2.5 rounded-full bg-vg-accent shrink-0" />
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-display text-xs sm:text-sm font-black tracking-tight text-vg-ink uppercase truncate">
                Attack
              </span>
              {isMyAttack && (
                <span className="px-1.5 py-0.5 rounded-sm bg-vg-accent text-[#FAF7F0] text-[10px] font-display font-black uppercase tracking-wider shrink-0">
                  You
                </span>
              )}
              {game.status !== "WAITING" && (
                <span className="font-mono text-sm sm:text-base font-bold text-vg-accent tabular-nums">
                  {attackLeft}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center shrink-0">
          <div className="flex items-center gap-2">
            <span className="font-display text-xs sm:text-sm font-black tracking-tight text-vg-ink">
              Callouts
            </span>
            {me && (
              <span
                className={cn(
                  "inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold uppercase tracking-wide",
                  isMyAttack
                    ? "bg-vg-accent text-[#FAF7F0]"
                    : "bg-[#1D4ED8] text-[#FAF7F0]",
                )}
              >
                {me.role === "IGL" ? (
                  <>
                    <Crown className="h-3 w-3 text-[#E5A93C] shrink-0" />
                    <span>{me.team} · IGL</span>
                  </>
                ) : (
                  <span>{me.team} · OPERATIVE</span>
                )}
              </span>
            )}
          </div>

          {game.status === "PLAYING" ? (
            <div className="flex items-center gap-2 mt-0.5">
              <span
                className={cn(
                  "text-[11px] font-bold px-2 py-0.5 rounded-full",
                  activeTeam === "ATTACK"
                    ? "bg-vg-accent/15 text-vg-accent"
                    : "bg-vg-defense-bg text-vg-defense",
                )}
              >
                {activeTeam === "ATTACK" ? "Attack" : "Defense"} ·{" "}
                {phase === "CLUE" ? "Clue" : "Guess"}
              </span>
              {hasTimer && (
                <span
                  className={cn(
                    "inline-flex items-center gap-1 font-mono text-xs font-bold tabular-nums",
                    msLeft < 10000 ? "text-vg-accent" : "text-vg-ink-soft",
                  )}
                >
                  <Clock className="h-3 w-3" />
                  {formatSeconds(msLeft)}
                </span>
              )}
            </div>
          ) : (
            <span className="text-[11px] font-medium text-vg-ink-muted mt-0.5">
              {game.status === "WAITING"
                ? "Pick teams & IGLs"
                : "Match finished"}
            </span>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 sm:gap-3 min-w-0">
          <div
            className={cn(
              "flex items-center gap-2.5 px-3 py-1.5 rounded-xl border transition",
              game.status === "PLAYING" && activeTeam === "DEFENSE"
                ? "border-vg-defense bg-vg-defense-bg"
                : "border-vg-line bg-vg-surface/70",
              isMyDefense && "ring-1 ring-vg-defense/60",
            )}
          >
            <div className="flex items-center gap-2 min-w-0">
              {game.status !== "WAITING" && (
                <span className="font-mono text-sm sm:text-base font-bold text-vg-defense tabular-nums">
                  {defenseLeft}
                </span>
              )}
              {isMyDefense && (
                <span className="px-1.5 py-0.5 rounded-sm bg-[#1D4ED8] text-[#FAF7F0] text-[10px] font-display font-black uppercase tracking-wider shrink-0">
                  You
                </span>
              )}
              <span className="font-display text-xs sm:text-sm font-black tracking-tight text-vg-ink uppercase truncate">
                Defense
              </span>
            </div>
            <span className="h-2.5 w-2.5 rounded-full bg-vg-defense shrink-0" />
          </div>

          <ThemeToggle className="hidden sm:flex shrink-0" />
        </div>
      </div>
    </header>
  );
}
