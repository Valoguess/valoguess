"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Check, Disc3, Lock } from "lucide-react";
import { ThirdWheelGameDTO } from "@/types/thirdWheel";
import { AGENTS } from "@/consts/agents";
import { AgentPortrait } from "@/components/AgentPortrait";
import { usePartyStore } from "@/store/partyStore";
import { useAuthStore } from "@/store/authStore";
import { getPlayerBanner } from "@/consts";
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
  const { party } = usePartyStore();
  const { user } = useAuthStore();
  const state = game.state;
  const [selectedId, setSelectedId] = useState<string | null>(null);

  if (!state) return null;

  const isThirdWheel = state.myRole === "THIRD_WHEEL";
  const thirdWheelPlayer = game.players.find(
    (p) => p.id === state.thirdWheelId,
  );
  const twMember = thirdWheelPlayer
    ? party?.members.find((m) => m.id === thirdWheelPlayer.id)
    : undefined;
  const isTwMe = thirdWheelPlayer?.id === user?.id;
  const twBanner = getPlayerBanner(
    twMember?.banner ?? (isTwMe ? user?.banner : undefined),
  );
  const twAvatarSrc =
    twMember?.image || (isTwMe ? user?.image : undefined) || twBanner.cardPath;

  const boardAgents = state.boardAgentIds
    .map((id) => agentMap.get(id))
    .filter((agent): agent is (typeof AGENTS)[number] => Boolean(agent));
  const selectedAgent = selectedId ? agentMap.get(selectedId) : null;

  const trayWidthClass =
    boardAgents.length >= 25
      ? "max-w-[940px]"
      : boardAgents.length > 15
        ? "max-w-[780px]"
        : "max-w-[600px]";

  const gridClass =
    boardAgents.length >= 25
      ? "grid-cols-5 sm:grid-cols-6 lg:grid-cols-10 max-w-[880px]"
      : boardAgents.length > 15
        ? "grid-cols-4 sm:grid-cols-5 lg:grid-cols-7 max-w-[720px]"
        : "grid-cols-3 min-[420px]:grid-cols-5 max-w-[540px]";

  return (
    <div className="flex-1 min-h-0 overflow-y-auto px-3 sm:px-5 py-3 pb-16 lg:pb-4 flex flex-col">
      <div
        className={cn(
          "board-tray my-auto mx-auto w-full p-3.5 sm:p-4 flex flex-col gap-3",
          trayWidthClass,
        )}
      >
        <div className="w-full flex flex-wrap items-center justify-between gap-2.5">
          {isThirdWheel ? (
            <div className="min-w-0">
              <h1 className="font-display text-lg sm:text-xl font-black tracking-tight text-vg-ink leading-tight">
                Pick your secret agent
              </h1>
              <p className="text-xs text-vg-ink-muted mt-0.5">
                Click an agent below to hide them from the table.
              </p>
            </div>
          ) : (
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="relative h-9 w-9 rounded-full overflow-hidden border-2 border-[#E5A93C] bg-[#1D1E20] shrink-0">
                <img
                  src={twAvatarSrc}
                  alt={thirdWheelPlayer?.name ?? "Third Wheel"}
                  className="h-full w-full object-cover object-top"
                />
              </div>
              <div className="min-w-0">
                <h1 className="font-display text-base sm:text-lg font-black tracking-tight text-vg-ink leading-tight flex items-center gap-2 truncate">
                  <span className="truncate">
                    {thirdWheelPlayer?.name ?? "Third Wheel"} is picking a secret agent…
                  </span>
                  <span className="h-2 w-2 rounded-full bg-[#E5A93C] animate-pulse shrink-0" />
                </h1>
                <p className="text-xs text-vg-ink-muted mt-0.5">
                  The round starts as soon as the agent is locked in.
                </p>
              </div>
            </div>
          )}

          <div className="flex items-center gap-2 shrink-0">
            {!isThirdWheel && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-vg-well border border-vg-line text-xs font-semibold text-vg-ink-muted shrink-0">
                <Lock className="h-3.5 w-3.5 text-vg-brass" />
                <span>Board locked</span>
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#E5A93C] text-[#1D1E20] font-mono text-xs font-black tabular-nums shrink-0">
              <Disc3 className="h-3.5 w-3.5" />
              <span>
                Round {state.roundNumber}/{state.totalRounds}
              </span>
            </span>
          </div>
        </div>

        <div className="tile-well p-2.5 sm:p-3 w-full">
          <div className={cn("grid gap-2 w-full mx-auto", gridClass)}>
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
                    isThirdWheel ? "cursor-pointer" : "cursor-default",
                  )}
                >
                  <div
                    className={cn(
                      "guess-tile-face overflow-hidden rounded-lg border bg-vg-card-frame transition-transform duration-150",
                      isSelected
                        ? "border-[#E5A93C] ring-2 ring-[#E5A93C]"
                        : isThirdWheel
                          ? "border-vg-card-border group-hover:border-vg-brass/60"
                          : "border-vg-card-border/60",
                    )}
                  >
                    <div className="relative aspect-square w-full overflow-hidden bg-[#1D1E20]">
                      <AgentPortrait
                        src={agent.iconPath}
                        alt={agent.name}
                        draggable={false}
                        className={cn(
                          "select-none object-cover object-top transition duration-200",
                          !isThirdWheel && "grayscale opacity-40",
                        )}
                      />
                      {isSelected && (
                        <span className="absolute top-1 right-1 h-4 w-4 rounded-full bg-[#E5A93C] text-[#1D1E20] flex items-center justify-center">
                          <Check className="h-2.5 w-2.5 stroke-[3]" />
                        </span>
                      )}
                    </div>
                    <div className="px-1 py-1 text-center border-t border-vg-card-border/60">
                      <p
                        className={cn(
                          "truncate font-body text-[11px] font-semibold text-vg-card-ink leading-none",
                          !isThirdWheel && "opacity-60",
                        )}
                      >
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
          <div className="w-full pt-2.5 border-t border-vg-line flex flex-col sm:flex-row items-center justify-between gap-2.5">
            {selectedAgent ? (
              <div className="flex items-center gap-3 min-w-0">
                <div className="relative h-10 w-10 rounded-xl overflow-hidden border-2 border-[#E5A93C] bg-[#1D1E20] shrink-0">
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
                "w-full sm:w-auto px-5 py-2.5 text-sm font-display font-black inline-flex items-center justify-center gap-2 transition shrink-0",
                selectedAgent
                  ? "token-btn-red cursor-pointer"
                  : "rounded-xl bg-vg-surface-alt border border-vg-line text-vg-ink-muted cursor-not-allowed",
              )}
            >
              <Lock className="h-3.5 w-3.5" />
              <span>
                {selectedAgent
                  ? `Lock in ${selectedAgent.name}`
                  : "Select an agent"}
              </span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
