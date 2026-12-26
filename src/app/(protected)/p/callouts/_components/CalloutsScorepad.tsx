"use client";

import { useEffect, useRef } from "react";
import { Crown, Skull, Trophy } from "lucide-react";
import { CalloutsGameDTO, CalloutsLogEntry } from "@/types/callouts";
import { cn } from "@/lib/utils";

interface CalloutsScorepadProps {
  game: CalloutsGameDTO;
  myId?: string;
}

function EntryRow({ entry }: { entry: CalloutsLogEntry }) {
  const isAttack = entry.team === "ATTACK";
  const teamLabel = isAttack ? "Attack" : "Defense";

  if (entry.type === "CLUE") {
    return (
      <div
        className={cn(
          "rounded-lg px-3 py-2 border flex items-center justify-between gap-2",
          isAttack
            ? "bg-vg-accent/10 border-vg-accent/30"
            : "bg-[#3B82F6]/10 border-[#3B82F6]/30",
        )}
      >
        <div className="min-w-0">
          <span
            className={cn(
              "block text-[10px] font-display font-extrabold uppercase tracking-wide leading-none",
              isAttack ? "text-vg-accent" : "text-vg-defense",
            )}
          >
            {teamLabel} IGL
          </span>
          <span className="block mt-1 font-display text-sm font-black uppercase text-vg-ink truncate">
            {entry.clueWord}
          </span>
        </div>
        <span className="inline-flex items-center justify-center px-1.5 py-0.5 rounded bg-[#E5A93C] text-[#1D1E20] font-mono text-xs font-bold tabular-nums shrink-0">
          {entry.clueCount === 0 ? "∞" : entry.clueCount}
        </span>
      </div>
    );
  }

  if (entry.type === "REVEAL") {
    const chipColor =
      entry.cardColor === "ATTACK"
        ? "bg-vg-accent text-[#FAF7F0]"
        : entry.cardColor === "DEFENSE"
          ? "bg-[#1D4ED8] text-[#FAF7F0]"
          : entry.cardColor === "SPIKE"
            ? "bg-[#111316] text-[#E8454E] border border-[#E8454E]/80"
            : "bg-vg-surface-alt text-vg-ink-soft border border-vg-line";

    const shortLabel =
      entry.cardColor === "ATTACK"
        ? "ATK"
        : entry.cardColor === "DEFENSE"
          ? "DEF"
          : entry.cardColor === "SPIKE"
            ? "SPIKE"
            : "NEUTRAL";

    return (
      <div className="rounded-lg px-2.5 py-1.5 bg-vg-canvas/60 border border-vg-line/70 flex items-center justify-between gap-2 text-xs">
        <span className="text-vg-ink-soft truncate min-w-0">
          <strong className="text-vg-ink font-semibold">
            {entry.actorName ?? "Player"}
          </strong>{" "}
          flipped{" "}
          <strong className="text-vg-ink font-bold">{entry.cardWord}</strong>
        </span>
        <span
          className={cn(
            "inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-display font-black uppercase tracking-wide shrink-0",
            chipColor,
          )}
        >
          {entry.cardColor === "SPIKE" && <Skull className="h-2.5 w-2.5 shrink-0" />}
          <span>{shortLabel}</span>
        </span>
      </div>
    );
  }

  if (entry.type === "TURN_END") {
    return (
      <div className="flex items-center gap-2 py-1 text-[11px] font-medium text-vg-ink-muted">
        <span className="h-px flex-1 bg-vg-line/70" />
        <span className="whitespace-nowrap">
          {entry.actorName === "Timer"
            ? "Time up · turn passed"
            : `${entry.actorName ?? teamLabel} ended turn`}
        </span>
        <span className="h-px flex-1 bg-vg-line/70" />
      </div>
    );
  }

  return (
    <div className="rounded-lg px-3 py-2 bg-[#147555]/15 border border-[#147555]/40 text-vg-mint text-xs font-display font-black uppercase tracking-wide flex items-center gap-1.5">
      <Trophy className="h-3.5 w-3.5 shrink-0" />
      <span>{teamLabel} wins the match!</span>
    </div>
  );
}

export function CalloutsScorepad({ game, myId }: CalloutsScorepadProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const log = game.state?.log ?? [];

  useEffect(() => {
    listRef.current?.scrollTo({
      top: listRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [log.length]);

  return (
    <div className="board-tray overflow-hidden flex flex-col w-full min-h-[300px] max-h-[540px] xl:max-h-[calc(100vh-132px)]">
      <div className="grid grid-cols-2 gap-2.5 p-3 border-b border-vg-line bg-vg-surface-alt/40 shrink-0">
        {(["ATTACK", "DEFENSE"] as const).map((team) => {
          const isAttack = team === "ATTACK";
          const members = game.players.filter((p) => p.team === team);
          return (
            <div
              key={team}
              className="rounded-lg bg-vg-canvas/65 border border-vg-line/80 px-2.5 py-2 min-w-0"
            >
              <div className="flex items-center gap-1.5 mb-1.5">
                <span
                  className={cn(
                    "h-2 w-2 rounded-full shrink-0",
                    isAttack ? "bg-vg-accent" : "bg-vg-defense",
                  )}
                />
                <span
                  className={cn(
                    "font-display text-[11px] font-black uppercase tracking-wide truncate",
                    isAttack ? "text-vg-accent" : "text-vg-defense",
                  )}
                >
                  {isAttack ? "Attack" : "Defense"}
                </span>
              </div>
              <div className="space-y-1 text-[11px]">
                {members.map((p) => {
                  const isMe = p.id === myId;
                  return (
                    <div
                      key={p.id}
                      className="flex items-center gap-1 min-w-0 text-vg-ink-soft"
                    >
                      {p.role === "IGL" && (
                        <Crown className="h-3 w-3 text-[#E5A93C] shrink-0" />
                      )}
                      <span className={cn("truncate", isMe && "text-vg-ink font-semibold")}>
                        {p.name}
                        {isMe ? " (You)" : ""}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-between px-3.5 py-2 border-b border-vg-line bg-vg-surface-alt/60 shrink-0">
        <span className="font-display text-xs font-black uppercase tracking-wide text-vg-ink">
          Match Log
        </span>
        <span className="inline-flex items-center justify-center min-w-[20px] px-1.5 py-0.5 rounded bg-vg-canvas border border-vg-line font-mono text-[11px] font-bold text-vg-ink-muted tabular-nums">
          {log.length}
        </span>
      </div>

      <div
        ref={listRef}
        className="flex-1 overflow-y-auto p-3 space-y-2 bg-vg-surface"
      >
        {log.length === 0 ? (
          <div className="h-full min-h-[140px] flex items-center justify-center text-center px-3 text-xs text-vg-ink-muted">
            Clues and flipped cards appear here live.
          </div>
        ) : (
          log.map((entry) => <EntryRow key={entry.id} entry={entry} />)
        )}
      </div>
    </div>
  );
}
