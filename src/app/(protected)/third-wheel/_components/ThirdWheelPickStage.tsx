"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Check, Disc3, Lock } from "lucide-react";
import { ThirdWheelGameDTO } from "@/types/thirdWheel";
import { AGENTS } from "@/consts/agents";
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

  const gridCols =
    boardAgents.length >= 25
      ? "grid-cols-3 sm:grid-cols-5 lg:grid-cols-6"
      : "grid-cols-3 sm:grid-cols-5";

  return (
    <div className="w-full max-w-5xl mx-auto px-3 sm:px-5 pt-3 pb-24 flex flex-col gap-4">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className={cn(
          "board-tray px-4 sm:px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3",
          isThirdWheel && "border-vg-brass/65 bg-vg-brass/10",
        )}
      >
        <div className="flex items-start gap-3">
          <div
            className={cn(
              "h-10 w-10 rounded-xl flex items-center justify-center shrink-0 border",
              isThirdWheel
                ? "bg-[#E5A93C] text-[#1D1E20] border-[#B07712]/40"
                : "bg-vg-well text-vg-ink-muted border-vg-line",
            )}
          >
            <Disc3 className={cn("h-5 w-5", !isThirdWheel && "animate-spin")} />
          </div>
          <div>
            <h1 className="font-display text-lg sm:text-xl font-black tracking-tight text-vg-ink">
              {isThirdWheel
                ? "Pick your secret target"
                : `${thirdWheelPlayer?.name ?? "Third Wheel"} is choosing a secret agent`}
            </h1>
            <p className="text-xs sm:text-sm text-vg-ink-muted mt-0.5">
              {isThirdWheel
                ? "Choose an agent from this board. You will drop preset or custom clues to keep both guessers guessing."
                : "Study the board while they pick. You can guess freely anytime once the round opens."}
            </p>
          </div>
        </div>

        <span className="text-xs font-mono font-bold text-vg-ink-muted bg-vg-well border border-vg-line px-2.5 py-1 rounded-lg self-start sm:self-auto shrink-0 tabular-nums">
          {boardAgents.length} agents
        </span>
      </motion.div>

      <div className="board-tray p-3 sm:p-4">
        <div className={cn("grid gap-2 sm:gap-2.5", gridCols)}>
          {boardAgents.map((agent, index) => {
            const isSelected = selectedId === agent.id;
            return (
              <motion.button
                key={agent.id}
                type="button"
                disabled={!isThirdWheel}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  type: "spring",
                  stiffness: 380,
                  damping: 28,
                  delay: Math.min(index * 0.018, 0.32),
                }}
                whileHover={isThirdWheel ? { y: -3 } : undefined}
                whileTap={isThirdWheel ? { scale: 0.97 } : undefined}
                onClick={() => isThirdWheel && setSelectedId(agent.id)}
                className={cn(
                  "card-standee group relative overflow-hidden p-1.5 flex flex-col gap-1.5 text-left transition",
                  isThirdWheel
                    ? "cursor-pointer hover:ring-2 hover:ring-vg-brass/70"
                    : "cursor-default opacity-90",
                  isSelected && "ring-2 ring-[#E5A93C] bg-vg-brass/15",
                )}
              >
                <div className="tile-well relative aspect-[4/5] w-full overflow-hidden rounded-md bg-vg-well">
                  <img
                    src={agent.iconPath}
                    alt={agent.name}
                    className="h-full w-full object-cover object-top"
                  />
                  {isSelected && (
                    <div className="absolute top-1.5 right-1.5 h-6 w-6 rounded-full bg-[#E5A93C] text-[#1D1E20] flex items-center justify-center shadow-sm">
                      <Check className="h-3.5 w-3.5 stroke-[3]" />
                    </div>
                  )}
                </div>
                <div className="px-0.5 flex items-center justify-between gap-1">
                  <span className="font-display text-xs font-black text-vg-card-ink truncate">
                    {agent.name}
                  </span>
                  <span className="text-[10px] font-medium text-vg-card-muted truncate">
                    {agent.role}
                  </span>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>

      {isThirdWheel && selectedAgent && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-1.5rem)] max-w-xl"
        >
          <div className="board-tray p-3 sm:p-3.5 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 border-vg-brass/70 shadow-2xl">
            <div className="flex items-center gap-3 min-w-0">
              <div className="h-12 w-12 rounded-xl overflow-hidden bg-vg-well border border-vg-brass/60 shrink-0">
                <img
                  src={selectedAgent.iconPath}
                  alt={selectedAgent.name}
                  className="h-full w-full object-cover object-top"
                />
              </div>
              <div className="min-w-0">
                <div className="font-display text-sm font-black text-vg-ink truncate">
                  {selectedAgent.name}
                </div>
                <div className="text-[11px] text-vg-ink-muted truncate">
                  {selectedAgent.role} · {selectedAgent.origin} ·{" "}
                  {selectedAgent.powerSource} · {selectedAgent.releaseYear}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onPickAgent(selectedAgent.id)}
              className="w-full sm:w-auto px-4 py-2.5 token-btn-red text-xs font-display font-black inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
            >
              <Lock className="h-3.5 w-3.5" />
              <span>Lock in secret target</span>
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
