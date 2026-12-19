"use client";

import { useState } from "react";
import { LogOut, Eye, Shield } from "lucide-react";
import { Agent } from "@/lib/data";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { AgentPortrait } from "@/components/AgentPortrait";
import { SecretAgentCard } from "./SecretAgentCard";

interface MobileSecretAgentBarProps {
  agent: Agent;
  time: string;
  round: number;
  maxRounds: number;
  yourTurn: boolean;
  map?: string;
  onLeaveGame: () => void;
}

export function MobileSecretAgentBar({
  agent,
  time,
  round,
  maxRounds,
  yourTurn,
  map,
  onLeaveGame,
}: MobileSecretAgentBarProps) {
  const [showFullCard, setShowFullCard] = useState(false);

  return (
    <>
      <div className="flex items-center justify-between gap-3 p-3 rounded-xs border-2 border-[#0F1923] bg-[#0F1923] text-[#ECE8E1] mb-3">
        <button
          type="button"
          onClick={() => setShowFullCard(true)}
          className="flex items-center gap-3 cursor-pointer group min-w-0 text-left"
          title="Tap to view full agent dossier"
        >
          <div className="relative h-12 w-12 rounded-xs overflow-hidden border border-[#ECE8E1]/25 bg-[#15212E] shrink-0">
            <AgentPortrait
              src={agent.iconPath || `/agents/icon/${agent.id}.webp`}
              alt={agent.name}
              className="object-cover"
            />
          </div>

          <div className="flex flex-col min-w-0">
            <div className="flex items-center gap-1.5">
              <Shield className="h-3.5 w-3.5 text-[#FF4655] shrink-0" />
              <span className="font-display text-xs font-bold uppercase tracking-wider text-[#FF4655] truncate">
                Secret Agent
              </span>
            </div>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="font-valorant font-extrabold text-base text-white tracking-wider truncate uppercase">
                {agent.name}
              </span>
              <span className="text-xs font-display font-bold text-[#0F1923] uppercase bg-[#3CF2C4] px-1.5 py-0.5 rounded-xs shrink-0">
                {agent.role}
              </span>
            </div>
          </div>
        </button>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowFullCard(true)}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xs border border-[#ECE8E1]/20 bg-[#1B2733] hover:bg-[#223140] text-white text-xs font-display font-bold uppercase tracking-wider transition cursor-pointer"
          >
            <Eye className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">View</span>
          </button>

          <button
            type="button"
            onClick={onLeaveGame}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xs bg-[#FF4655] hover:bg-[#e03847] text-white text-xs font-display font-bold uppercase tracking-wider transition cursor-pointer"
            title="Leave Match"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Leave</span>
          </button>
        </div>
      </div>

      <Dialog open={showFullCard} onOpenChange={setShowFullCard}>
        <DialogContent className="w-[calc(100vw-2rem)] max-w-sm bg-transparent border-none p-0 overflow-hidden rounded-xs shadow-none">
          <DialogTitle className="sr-only">Secret Agent Details</DialogTitle>
          <SecretAgentCard
            agent={agent}
            time={time}
            round={round}
            maxRounds={maxRounds}
            yourTurn={yourTurn}
            map={map}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}
