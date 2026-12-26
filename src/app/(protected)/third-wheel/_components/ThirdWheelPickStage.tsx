"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Check, Lock } from "lucide-react";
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
    <div className="flex-1 min-h-0 flex flex-col items-center justify-center px-4 py-4 gap-4 lg:overflow-hidden">
      <div className="third-wheel-tray w-full max-w-[1160px] p-4 sm:p-5 flex flex-col items-center gap-4">
        <div className="text-center">
          <h1 className="font-display text-lg sm:text-xl font-black tracking-tight text-vg-ink">
            {isThirdWheel
              ? "Pick your secret agent"
              : `${thirdWheelPlayer?.name ?? "Third Wheel"} is picking a secret agent…`}
          </h1>
          {isThirdWheel && (
            <p className="text-xs text-vg-ink-muted mt-1">
              You’ll give clues to keep both guessers off the trail.
            </p>
          )}
        </div>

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
                  "overflow-hidden rounded-lg border bg-vg-card-frame transition-transform duration-150",
                  isThirdWheel && "group-hover:-translate-y-0.5",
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

      {isThirdWheel && (
        <button
          type="button"
          disabled={!selectedAgent}
          onClick={() => selectedAgent && onPickAgent(selectedAgent.id)}
          className={cn(
            "px-6 py-2.5 text-sm font-display font-black inline-flex items-center gap-2 transition",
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
      )}
      </div>
    </div>
  );
}
