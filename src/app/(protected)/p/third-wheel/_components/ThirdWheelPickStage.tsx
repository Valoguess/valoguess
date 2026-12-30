"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Check, Disc3, Lock } from "lucide-react";
import { ThirdWheelGameDTO } from "@/types/thirdWheel";
import { AGENTS } from "@/consts/agents";
import { AgentPortrait } from "@/components/AgentPortrait";
import { cn } from "@/lib/utils";

interface ThirdWheelPickStageProps {
  game: ThirdWheelGameDTO;
  onPickAgent: (agentId: string) => void;
}

const agentMap = new Map(AGENTS.map((agent) => [agent.id, agent]));

export function ThirdWheelPickStage({
  game,
  onPickAgent,
}: ThirdWheelPickStageProps) {
  const state = game.state;
  const [selectedId, setSelectedId] = useState<string | null>(null);

  if (!state) return null;

  const isThirdWheel = state.myRole === "THIRD_WHEEL";
  const thirdWheelPlayer = game.players.find(
    (p) => p.id === state.thirdWheelId,
  );
  const boardAgents = state.boardAgentIds
    .map((id) => agentMap.get(id))
    .filter((agent): agent is (typeof AGENTS)[number] => Boolean(agent));
  const selectedAgent = selectedId ? agentMap.get(selectedId) : null;

  const gridClass =
    boardAgents.length >= 25
      ? "grid-cols-5 sm:grid-cols-6 lg:grid-cols-10 max-w-[1100px]"
      : boardAgents.length > 15
        ? "grid-cols-4 sm:grid-cols-5 lg:grid-cols-7 max-w-[920px]"
        : "grid-cols-3 min-[420px]:grid-cols-5 max-w-[820px]";

  return (
    <div className="flex-1 min-h-0 flex flex-col items-center justify-start sm:justify-center px-3 sm:px-5 py-4 pb-16 lg:pb-4 gap-4 overflow-y-auto">
      <div className="board-tray w-full max-w-[1160px] p-4 sm:p-5 flex flex-col items-center gap-4">
        <div className="w-full flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="font-display text-lg sm:text-xl font-black tracking-tight text-vg-ink">
              {isThirdWheel
                ? "Pick your secret agent"
                : `${thirdWheelPlayer?.name ?? "Third Wheel"} is picking a secret agent…`}
            </h1>
            {isThirdWheel && (
              <p className="text-xs text-vg-ink-muted mt-0.5">
                Choose the agent you want to hide, then drop custom or preset clues to keep guessers off the trail.
              </p>
            )}
          </div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#E5A93C] text-[#1D1E20] font-mono text-xs font-black tabular-nums shrink-0">
            <Disc3 className="h-3.5 w-3.5" />
            <span>Round {state.roundNumber} · Third Wheel</span>
          </span>
        </div>

        <div className="tile-well p-3 w-full">
          <div className={cn("grid gap-2 sm:gap-2.5 w-full mx-auto", gridClass)}>
          {boardAgents.map((agent, index) => {
            const isSelected = selectedId === agent.id;
            return (
              <motion.button
                key={agent.id}
                type="button"
                disabled={!isThirdWheel}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.22,
                  ease: [0.25, 1, 0.5, 1],
                  delay: Math.min(index * 0.012, 0.2),
                }}
                onClick={() => isThirdWheel && setSelectedId(agent.id)}
                className={cn(
                  "group text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vg-brass rounded-lg",
                  isThirdWheel ? "cursor-pointer" : "cursor-default opacity-85",
                )}
              >
                <div
                  className={cn(
                    "guess-tile-face overflow-hidden rounded-lg border bg-vg-card-frame transition-transform duration-150",
                    isSelected
                      ? "border-[#E5A93C] ring-2 ring-[#E5A93C]"
                      : "border-vg-card-border group-hover:border-vg-brass/60",
                  )}
                >
                  <div className="relative aspect-square w-full overflow-hidden bg-[#1D1E20]">
                    <AgentPortrait
                      src={agent.iconPath}
                      alt={agent.name}
                      draggable={false}
                      className="select-none object-cover object-top"
                    />
                    {isSelected && (
                      <span className="absolute top-1 right-1 h-4 w-4 rounded-full bg-[#E5A93C] text-[#1D1E20] flex items-center justify-center">
                        <Check className="h-2.5 w-2.5 stroke-[3]" />
                      </span>
                    )}
                  </div>
                  <div className="px-1 py-1 text-center border-t border-vg-card-border/60">
                    <p className="truncate font-body text-[11px] font-semibold text-vg-card-ink leading-none">
                      {agent.name}
                    </p>
                  </div>
                </div>
              </motion.button>
            );
          })}
          </div>
        </div>

        {isThirdWheel && (
          <div className="w-full pt-3 border-t border-vg-line flex flex-col sm:flex-row items-center justify-between gap-3">
            {selectedAgent ? (
              <div className="flex items-center gap-3 min-w-0">
                <div className="relative h-11 w-11 rounded-xl overflow-hidden border-2 border-[#E5A93C] bg-[#1D1E20] shrink-0">
                  <AgentPortrait
                    src={selectedAgent.iconPath}
                    alt={selectedAgent.name}
                    className="object-cover object-top"
                  />
                </div>
                <div className="min-w-0">
                  <div className="font-display text-sm font-black text-vg-ink leading-tight">
                    {selectedAgent.name}
                  </div>
                  <div className="flex flex-wrap items-center gap-1 mt-1">
                    {[
                      selectedAgent.role,
                      selectedAgent.origin,
                      selectedAgent.powerSource,
                      String(selectedAgent.releaseYear),
                    ].map((chip) => (
                      <span
                        key={chip}
                        className="px-2 py-0.5 rounded-md bg-vg-well border border-vg-line text-[10px] font-semibold text-vg-ink-soft"
                      >
                        {chip}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-xs text-vg-ink-muted">
                Click any agent above to preview details and lock it in.
              </p>
            )}

            <button
              type="button"
              disabled={!selectedAgent}
              onClick={() => selectedAgent && onPickAgent(selectedAgent.id)}
              className={cn(
                "w-full sm:w-auto px-6 py-2.5 text-sm font-display font-black inline-flex items-center justify-center gap-2 transition shrink-0",
                selectedAgent
                  ? "token-btn-red cursor-pointer"
                  : "rounded-xl bg-vg-surface-alt border border-vg-line text-vg-ink-muted cursor-not-allowed",
              )}
            >
              <Lock className="h-3.5 w-3.5" />
              <span>
                {selectedAgent ? `Lock in ${selectedAgent.name}` : "Select an agent"}
              </span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
