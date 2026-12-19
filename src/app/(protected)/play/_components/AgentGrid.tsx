"use client";

import { Crosshair, RotateCcw } from "lucide-react";
import { AGENTS, Role } from "@/lib/data";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { useGameStore } from "@/store/gameStore";
import { useAuthStore } from "@/store/authStore";
import { AgentPortrait } from "@/components/AgentPortrait";

interface AgentGridProps {
  externalEliminated?: Set<string>;
  onToggleEliminated?: (id: string) => void;
  onResetEliminated?: () => void;
  onOpenGuessModal?: () => void;
}

export function AgentGrid({
  externalEliminated,
  onToggleEliminated,
  onResetEliminated,
  onOpenGuessModal,
}: AgentGridProps = {}) {
  const [internalEliminated, setInternalEliminated] = useState<Set<string>>(
    new Set(),
  );
  const [selectedRole, setSelectedRole] = useState<Role | "ALL">("ALL");
  const { game } = useGameStore();
  const { user } = useAuthStore();

  const eliminated = externalEliminated ?? internalEliminated;

  const toggleEliminated = (id: string) => {
    if (onToggleEliminated) {
      onToggleEliminated(id);
      return;
    }
    setInternalEliminated((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  const handleResetEliminated = () => {
    if (onResetEliminated) {
      onResetEliminated();
    }
    setInternalEliminated(new Set());
  };

  const myPlayer =
    game?.players.find(
      (p) => p.id === user?.id || (p.state && p.state.secretAgent !== null),
    ) || game?.players[0];
  const isFreeform = game?.settings?.questionMode === "FREEFORM";
  const isMyTurn = Boolean(myPlayer?.state?.isMyTurn);
  const guessesRemaining = myPlayer?.state?.guessesRemaining ?? 0;
  const hasGuesses = guessesRemaining === -1 || guessesRemaining > 0;
  const canGuess = (isFreeform || isMyTurn) && hasGuesses;

  const filteredAgents =
    selectedRole === "ALL"
      ? AGENTS
      : AGENTS.filter((a) => a.role === selectedRole);

  const remainingCount = AGENTS.length - eliminated.size;

  return (
    <div className="mt-3 sm:mt-4 flex flex-col border-2 border-vg-line-strong bg-vg-surface p-3.5 sm:p-5 rounded-xs select-none">
      <div className="mb-3.5 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5">
            <span className="font-valorant text-sm font-extrabold uppercase tracking-wider text-vg-ink">
              Suspect Board
            </span>
            <span className="text-xs font-mono font-bold text-white bg-[#0F1923] px-2.5 py-0.5 rounded-xs tabular-nums">
              {remainingCount} / {AGENTS.length}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleResetEliminated}
              disabled={eliminated.size === 0}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xs border-2 border-vg-line bg-vg-canvas hover:border-vg-line-strong text-vg-ink text-xs font-display font-bold uppercase tracking-wider transition disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
              title="Restore all eliminated agents"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>

            {canGuess && onOpenGuessModal && (
              <button
                type="button"
                onClick={onOpenGuessModal}
                className="flex items-center gap-1.5 px-4 py-1.5 bg-[#FF4655] hover:bg-[#e03847] border-2 border-vg-line-strong text-white text-xs font-valorant font-extrabold uppercase tracking-wider rounded-xs transition active:translate-y-0.5 cursor-pointer"
                title="Lock in your final guess"
              >
                <Crosshair className="h-3.5 w-3.5" />
                <span>Lock In Guess</span>
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {(["ALL", "Duelist", "Initiator", "Controller", "Sentinel"] as const).map((r) => {
            const count =
              r === "ALL"
                ? AGENTS.length
                : AGENTS.filter((a) => a.role === r).length;
            const isSelected = selectedRole === r;
            return (
              <button
                key={r}
                type="button"
                onClick={() => setSelectedRole(r)}
                className={cn(
                  "px-3 py-1.5 text-xs font-display font-bold uppercase tracking-wider rounded-xs border-2 transition cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5",
                  isSelected
                    ? "bg-[#0F1923] border-[#0F1923] text-white"
                    : "text-vg-ink-soft hover:text-vg-ink bg-vg-surface-alt/60 hover:bg-vg-canvas border-vg-line",
                )}
              >
                <span>{r}</span>
                <span
                  className={cn(
                    "text-xs font-mono tabular-nums",
                    isSelected ? "text-[#3CF2C4]" : "text-vg-ink-muted",
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-4 min-[440px]:grid-cols-5 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-9 xl:grid-cols-10 gap-2 sm:gap-2.5">
        {filteredAgents.map((a) => {
          const isOut = eliminated.has(a.id);

          return (
            <button
              key={a.id}
              type="button"
              onClick={() => toggleEliminated(a.id)}
              className="group cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF4655] rounded-xs"
              title={`${a.name} (${a.role}, ${a.origin}) — Click to ${isOut ? "restore" : "eliminate"}`}
            >
              <div
                className={cn(
                  "relative aspect-[4/5] overflow-hidden rounded-xs border-2 transition-all duration-150 bg-[#0F1923]",
                  isOut
                    ? "border-vg-line scale-[0.97]"
                    : "border-[#0F1923] hover:border-[#FF4655] hover:-translate-y-0.5 active:scale-95",
                )}
              >
                <AgentPortrait
                  src={a.iconPath}
                  alt={a.name}
                  draggable={false}
                  className={cn(
                    "select-none object-cover transition-all duration-200",
                    isOut && "grayscale opacity-30 scale-95",
                  )}
                  fallbackClassName={cn(isOut && "opacity-40")}
                />

                <div
                  className={cn(
                    "absolute inset-x-0 bottom-0 h-9 bg-gradient-to-t from-[#0F1923] via-[#0F1923]/80 to-transparent",
                    isOut && "opacity-60",
                  )}
                />

                <p
                  className={cn(
                    "absolute bottom-1 left-0 right-0 z-20 truncate px-1 text-center font-display text-xs font-bold uppercase tracking-wide text-white",
                    isOut && "line-through opacity-55",
                  )}
                >
                  {a.name}
                </p>

                {isOut && (
                  <div className="absolute inset-0 bg-vg-surface-alt/55 flex items-center justify-center pointer-events-none">
                    <span className="animate-stamp-in px-2 py-0.5 border-2 border-[#FF4655] bg-vg-canvas/95 text-[#FF4655] font-valorant text-xs font-black tracking-widest uppercase rounded-xs">
                      OUT
                    </span>
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
