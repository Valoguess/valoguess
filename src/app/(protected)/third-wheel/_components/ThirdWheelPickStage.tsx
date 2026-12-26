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
      ? "grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 max-w-[1100px]"
      : boardAgents.length > 15
        ? "grid-cols-4 sm:grid-cols-5 lg:grid-cols-7 max-w-[900px]"
        : "grid-cols-3 min-[420px]:grid-cols-5 max-w-[660px]";

  return (
    <div className="flex-1 min-h-0 max-w-[1560px] w-full mx-auto px-3 sm:px-4 py-2.5 flex flex-col gap-2.5 lg:overflow-hidden">
      <div
        className={cn(
          "board-tray px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5 shrink-0",
          isThirdWheel && "border-vg-brass/65 bg-vg-brass/10",
        )}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className={cn(
              "h-8 w-8 rounded-lg flex items-center justify-center shrink-0 border",
              isThirdWheel
                ? "bg-[#E5A93C] text-[#1D1E20] border-[#B07712]/40"
                : "bg-vg-well text-vg-ink-muted border-vg-line",
            )}
          >
            <Disc3 className={cn("h-4 w-4", !isThirdWheel && "animate-spin")} />
          </span>
          <div className="min-w-0">
            <h1 className="font-display text-sm sm:text-base font-black tracking-tight text-vg-ink truncate">
              {isThirdWheel
                ? "Pick your secret target"
                : `${thirdWheelPlayer?.name ?? "Third Wheel"} is picking a secret agent`}
            </h1>
            <p className="text-[11px] text-vg-ink-muted truncate">
              {isThirdWheel
                ? "Select any agent below, then lock it in to open the round."
                : "Study the board while they pick — you can guess anytime once it starts."}
            </p>
          </div>
        </div>

        {isThirdWheel ? (
          selectedAgent ? (
            <div className="flex items-center gap-2.5 shrink-0">
              <div className="hidden sm:flex items-center gap-2 px-2.5 py-1 rounded-lg bg-vg-well border border-vg-brass/50">
                <span className="font-display text-xs font-black text-vg-ink">
                  {selectedAgent.name}
                </span>
                <span className="text-[10px] text-vg-ink-muted">
                  {selectedAgent.role} · {selectedAgent.origin}
                </span>
              </div>
              <button
                type="button"
                onClick={() => onPickAgent(selectedAgent.id)}
                className="px-3.5 py-2 token-btn-red text-xs font-display font-black inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Lock className="h-3.5 w-3.5" />
                <span>Lock in {selectedAgent.name}</span>
              </button>
            </div>
          ) : (
            <span className="text-xs font-mono font-bold text-vg-ink-muted bg-vg-well border border-vg-line px-2.5 py-1 rounded-lg tabular-nums shrink-0">
              {boardAgents.length} agents
            </span>
          )
        ) : (
          <span className="text-xs font-mono font-bold text-vg-ink-muted bg-vg-well border border-vg-line px-2.5 py-1 rounded-lg tabular-nums shrink-0">
            {boardAgents.length} agents
          </span>
        )}
      </div>

      <div className="flex-1 min-h-0 board-tray p-3 sm:p-4 flex items-center justify-center overflow-y-auto">
        <div className={cn("grid gap-2 w-full mx-auto", gridClass)}>
          {boardAgents.map((agent, index) => {
            const isSelected = selectedId === agent.id;
            return (
              <motion.button
                key={agent.id}
                type="button"
                disabled={!isThirdWheel}
                initial={{ opacity: 0, y: 10, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{
                  duration: 0.28,
                  ease: [0.16, 1, 0.3, 1],
                  delay: Math.min(index * 0.015, 0.26),
                }}
                onClick={() => isThirdWheel && setSelectedId(agent.id)}
                className={cn(
                  "group text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vg-brass rounded-lg",
                  isThirdWheel ? "cursor-pointer" : "cursor-default opacity-90",
                )}
              >
                <div
                  className={cn(
                    "tile-well p-[2px] rounded-lg transition-transform duration-150",
                    isThirdWheel && "group-hover:-translate-y-0.5",
                  )}
                >
                  <div
                    className={cn(
                      "relative overflow-hidden rounded-[6px] border flex flex-col bg-vg-card-frame",
                      isSelected
                        ? "border-[#E5A93C] ring-2 ring-[#E5A93C]"
                        : "border-vg-card-border group-hover:border-vg-brass/65",
                    )}
                  >
                    <div
                      className={cn(
                        "relative w-full overflow-hidden bg-[#1D1E20]",
                        boardAgents.length > 15 ? "aspect-square" : "aspect-[5/6]",
                      )}
                    >
                      <AgentPortrait
                        src={agent.iconPath}
                        alt={agent.name}
                        draggable={false}
                        className="select-none object-cover object-top"
                      />
                      {isSelected && (
                        <span className="absolute top-1 right-1 h-5 w-5 rounded-full bg-[#E5A93C] text-[#1D1E20] flex items-center justify-center shadow-sm">
                          <Check className="h-3 w-3 stroke-[3]" />
                        </span>
                      )}
                    </div>
                    <div className="bg-vg-card-frame px-1 py-1 text-center border-t border-vg-card-border/70">
                      <p className="truncate font-body text-[11px] font-bold text-vg-card-ink leading-none">
                        {agent.name}
                      </p>
                    </div>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
