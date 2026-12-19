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
      <div className="flex items-center justify-between gap-3 p-2.5 card-standee text-vg-card-ink mb-3">
        <button
          type="button"
          onClick={() => setShowFullCard(true)}
          className="flex items-center gap-3 cursor-pointer group min-w-0 text-left"
          title="Tap to view full agent card"
        >
          <div className="relative h-12 w-12 rounded-lg overflow-hidden border border-vg-card-border bg-[#1D1E20] shrink-0">
            <AgentPortrait
              src={agent.iconPath || `/agents/icon/${agent.id}.webp`}
              alt={agent.name}
              className="object-cover"
            />
          </div>

          <div className="flex flex-col min-w-0">
            <div className="flex items-center gap-1.5">
              <Shield className="h-3.5 w-3.5 text-vg-accent shrink-0" />
              <span className="text-[11px] font-bold uppercase tracking-wide text-vg-card-muted truncate">
                Your secret card
              </span>
            </div>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="font-display font-black text-base text-vg-card-ink tracking-tight truncate">
                {agent.name}
              </span>
              <span className="text-[11px] font-bold text-[#FAF7F0] bg-[#147555] px-1.5 py-0.5 rounded-md shrink-0">
                {agent.role}
              </span>
            </div>
          </div>
        </button>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowFullCard(true)}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-vg-card-border bg-vg-card-chip hover:bg-vg-surface-alt text-vg-card-ink text-xs font-semibold transition cursor-pointer"
          >
            <Eye className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">View</span>
          </button>

          <button
            type="button"
            onClick={onLeaveGame}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#D6363F] hover:bg-[#BF2C35] text-[#FAF7F0] text-xs font-bold transition cursor-pointer"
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
