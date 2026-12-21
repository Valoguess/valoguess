"use client";

import { useEffect, useRef } from "react";
import { CalloutsGameDTO, CalloutsLogEntry } from "@/types/callouts";
import { cn } from "@/lib/utils";

interface CalloutsScorepadProps {
  game: CalloutsGameDTO;
}

function EntryRow({ entry }: { entry: CalloutsLogEntry }) {
  const isAttack = entry.team === "ATTACK";
  const teamBadge = isAttack ? "text-vg-accent" : "text-vg-defense";

  if (entry.type === "CLUE") {
    return (
      <div className="py-2 border-b border-vg-line/70 last:border-0 text-xs">
        <div className="flex items-center justify-between gap-2">
          <span className={cn("font-bold uppercase tracking-wide text-[11px]", teamBadge)}>
            {entry.team} IGL
          </span>
          <span className="text-[11px] font-mono text-vg-ink-muted">clue</span>
        </div>
        <p className="mt-0.5 text-sm font-display font-black text-vg-ink uppercase">
          {entry.clueWord}{" "}
          <span className="font-mono text-vg-brass">
            {entry.clueCount === 0 ? "∞" : entry.clueCount}
          </span>
        </p>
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
            ? "bg-[#111316] text-[#E8454E] border border-[#E8454E]"
            : "bg-vg-surface-alt text-vg-ink-soft";

    return (
      <div className="py-2 border-b border-vg-line/70 last:border-0 flex items-center justify-between gap-2 text-xs">
        <span className="text-vg-ink-soft truncate">
          <strong className="text-vg-ink">{entry.actorName ?? "Player"}</strong> flipped{" "}
          <strong className="text-vg-ink">{entry.cardWord}</strong>
        </span>
        <span className={cn("px-1.5 py-0.5 rounded-md text-[10px] font-bold uppercase shrink-0", chipColor)}>
          {entry.cardColor}
        </span>
      </div>
    );
  }

  if (entry.type === "TURN_END") {
    return (
      <div className="py-1.5 border-b border-vg-line/70 last:border-0 text-[11px] font-medium text-vg-ink-muted">
        {entry.actorName === "Timer"
          ? `${entry.team} ran out of time — turn passed.`
          : `${entry.actorName ?? entry.team} ended the turn.`}
      </div>
    );
  }

  return (
    <div className="py-2 border-b border-vg-line/70 last:border-0 text-xs font-bold text-vg-mint uppercase tracking-wide">
      {entry.team} wins the match!
    </div>
  );
}

export function CalloutsScorepad({ game }: CalloutsScorepadProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const log = game.state?.log ?? [];

  useEffect(() => {
    listRef.current?.scrollTo({
      top: listRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [log.length]);

  return (
    <div className="board-tray overflow-hidden flex flex-col h-full min-h-[260px] max-h-[600px]">
      <div className="flex items-center justify-between px-4 py-3 border-b border-vg-line bg-vg-surface-alt/70 shrink-0">
        <span className="font-display text-sm font-black tracking-tight text-vg-ink">
          Scorepad
        </span>
        <span className="font-mono text-xs text-vg-ink-muted tabular-nums">
          {log.length} {log.length === 1 ? "entry" : "entries"}
        </span>
      </div>

      <div ref={listRef} className="flex-1 overflow-y-auto p-3 bg-notepad">
        {log.length === 0 ? (
          <div className="h-full min-h-[140px] flex items-center justify-center text-center px-3 text-xs text-vg-ink-muted">
            Clues and card flips are recorded here live.
          </div>
        ) : (
          log.map((entry) => <EntryRow key={entry.id} entry={entry} />)
        )}
      </div>

      <div className="border-t border-vg-line px-4 py-2.5 bg-vg-surface-alt/50 shrink-0">
        <div className="grid grid-cols-2 gap-2 text-[11px]">
          {(["ATTACK", "DEFENSE"] as const).map((team) => {
            const members = game.players.filter((p) => p.team === team);
            return (
              <div key={team} className="min-w-0">
                <span
                  className={cn(
                    "font-bold uppercase tracking-wide block mb-0.5",
                    team === "ATTACK" ? "text-vg-accent" : "text-vg-defense",
                  )}
                >
                  {team}
                </span>
                {members.map((p) => (
                  <div key={p.id} className="truncate text-vg-ink-soft">
                    {p.role === "IGL" ? "★ " : ""}
                    {p.name}
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
