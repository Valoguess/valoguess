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
    <div className="mt-3 sm:mt-4 flex flex-col board-tray p-3.5 sm:p-5 select-none">
      <div className="mb-3.5 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-baseline gap-2.5">
            <h2 className="font-display text-base font-black tracking-tight text-vg-ink">
              Agent Board
            </h2>
            <span className="text-xs font-mono font-bold text-vg-ink-soft bg-vg-surface-alt border border-vg-line px-2 py-0.5 rounded-md tabular-nums">
              {remainingCount} left
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleResetEliminated}
              disabled={eliminated.size === 0}
              className="flex items-center gap-1.5 px-3 py-1.5 token-btn-surface hover:bg-vg-canvas text-xs font-semibold transition disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
              title="Restore all eliminated agents"
            >
              <RotateCcw className="h-3.5 w-3.5 text-vg-ink-muted" />
              <span>Reset board</span>
            </button>

            {canGuess && onOpenGuessModal && (
              <button
                type="button"
                onClick={onOpenGuessModal}
                className="flex items-center gap-1.5 px-4 py-1.5 token-btn-red hover:bg-vg-accent-hover text-xs font-bold transition active:translate-y-0.5 cursor-pointer"
                title="Lock in your final guess"
              >
                <Crosshair className="h-3.5 w-3.5" />
                <span>Guess agent</span>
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
                  "px-3 py-1.5 text-xs font-semibold rounded-lg border transition cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5",
                  isSelected
                    ? "bg-vg-ink text-vg-canvas border-vg-ink"
                    : "text-vg-ink-soft hover:text-vg-ink bg-vg-canvas/70 hover:bg-vg-surface-alt border-vg-line",
                )}
              >
                <span>{r === "ALL" ? "All" : r}</span>
                <span
                  className={cn(
                    "text-[11px] font-mono tabular-nums",
                    isSelected ? "opacity-75" : "text-vg-ink-muted",
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-3 min-[390px]:grid-cols-4 min-[520px]:grid-cols-5 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-9 xl:grid-cols-10 gap-1.5 sm:gap-2.5">
        {filteredAgents.map((a) => {
          const isOut = eliminated.has(a.id);

          return (
            <button
              key={a.id}
              type="button"
              onClick={() => toggleEliminated(a.id)}
              aria-pressed={isOut}
              className="group guess-tile-stage cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vg-accent rounded-lg"
              title={`${a.name} (${a.role}, ${a.origin}) — Click to ${isOut ? "restore" : "eliminate"}`}
            >
              <div className="relative aspect-[4/5] tile-well p-[2px]">
                <div
                  className={cn(
                    "guess-tile-face relative h-full w-full overflow-hidden rounded-[6px] border flex flex-col bg-vg-card-frame",
                    isOut
                      ? "guess-tile-down border-vg-card-border/50"
                      : "border-vg-card-border",
                  )}
                >
                  <div className="relative flex-1 w-full overflow-hidden bg-[#1D1E20]">
                    <AgentPortrait
                      src={a.iconPath}
                      alt={a.name}
                      draggable={false}
                      className={cn(
                        "select-none object-cover object-top transition-all duration-200",
                        isOut && "grayscale opacity-35",
                      )}
                      fallbackClassName={cn(isOut && "opacity-40")}
                    />
                    {isOut && (
                      <div className="absolute inset-0 bg-[#1D1E20]/35 flex items-center justify-center pointer-events-none">
                        <span className="animate-stamp-in px-2 py-0.5 border-2 border-[#E8454E] bg-vg-card-frame/95 text-[#E8454E] font-display text-xs font-black tracking-widest uppercase rounded-sm shadow-sm">
                          OUT
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="bg-vg-card-frame px-1 py-1 text-center shrink-0 border-t border-vg-card-border/70">
                    <p
                      className={cn(
                        "truncate font-body text-[11px] font-bold text-vg-card-ink leading-none",
                        isOut && "line-through opacity-60",
                      )}
                    >
                      {a.name}
                    </p>
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
