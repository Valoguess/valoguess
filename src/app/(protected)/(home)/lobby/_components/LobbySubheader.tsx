"use client";

import { Party } from "@/types/party";

interface LobbySubheaderProps {
  party: Party | null;
}

export function LobbySubheader({ party }: LobbySubheaderProps) {
  const memberCount = party?.members?.length || 1;
  const ready = memberCount >= 2;

  return (
    <div className="relative z-20 px-4 sm:px-8 py-2.5 flex items-center justify-between shrink-0 select-none border-b border-[#0F1923]/12 bg-[#ECE8E1]/90">
      <div className="flex items-center gap-2.5 text-xs">
        <span className="h-2 w-2 rounded-full bg-[#FF4655]" />
        <span className="font-valorant text-xs font-extrabold tracking-[0.14em] text-[#0F1923] uppercase">
          Guess the Agent
        </span>
        <span className="text-[#0F1923]/25">/</span>
        <span className="text-[#324150] font-display font-bold uppercase tracking-wider">
          1v1 Duel ({memberCount}/2)
        </span>
      </div>

      <div className="flex items-center gap-2 text-xs font-display font-bold uppercase tracking-wider">
        {ready ? (
          <span className="text-[#0D947A] flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#0D947A]" />
            Ready to Launch
          </span>
        ) : (
          <span className="text-[#4F6070] flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-amber-500" />
            Waiting for Player 2
          </span>
        )}
      </div>
    </div>
  );
}
