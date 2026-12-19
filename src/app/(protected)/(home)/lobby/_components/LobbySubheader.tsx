"use client";

import { Party } from "@/types/party";

interface LobbySubheaderProps {
  party: Party | null;
}

export function LobbySubheader({ party }: LobbySubheaderProps) {
  const memberCount = party?.members?.length || 1;
  const ready = memberCount >= 2;

  return (
    <div className="relative z-20 px-4 sm:px-8 pt-4 pb-1 flex items-center justify-between max-w-4xl mx-auto w-full shrink-0 select-none">
      <div className="flex items-baseline gap-2.5">
        <h1 className="font-display text-lg sm:text-xl font-black tracking-tight text-vg-ink">
          Guess the Agent
        </h1>
        <span className="text-xs font-medium text-vg-ink-muted">
          1v1 Duel · {memberCount}/2 seated
        </span>
      </div>

      <span
        className={
          ready
            ? "text-xs font-semibold text-vg-mint bg-vg-mint-bg px-2.5 py-1 rounded-full"
            : "text-xs font-semibold text-vg-ink-muted bg-vg-surface px-2.5 py-1 rounded-full border border-vg-line"
        }
      >
        {ready ? "Table ready" : "Waiting for rival"}
      </span>
    </div>
  );
}
