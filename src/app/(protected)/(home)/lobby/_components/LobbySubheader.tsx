"use client";

import { Party } from "@/types/party";
import { cn } from "@/lib/utils";

export type LobbySelectedMode = "GUESS_AGENT" | "CALLOUTS";

interface LobbySubheaderProps {
  party: Party | null;
  isHost: boolean;
  selectedMode: LobbySelectedMode;
  onSelectMode: (mode: LobbySelectedMode) => void;
}

export function LobbySubheader({
  party,
  isHost,
  selectedMode,
  onSelectMode,
}: LobbySubheaderProps) {
  const memberCount = party?.members?.length || 1;
  const isCallouts = selectedMode === "CALLOUTS";
  const ready = isCallouts ? memberCount >= 4 : memberCount >= 2;
  const targetLabel = isCallouts
    ? `4–10 players · ${memberCount}/10 seated`
    : `1v1 duel · ${memberCount}/2 seated`;

  return (
    <div className="relative z-20 px-3 sm:px-8 pt-3 sm:pt-4 pb-1 flex flex-wrap items-center justify-between gap-2.5 sm:gap-3 max-w-4xl mx-auto w-full shrink-0 select-none">
      <div className="flex items-center gap-3 flex-wrap">
        <div
          className={cn(
            "inline-flex p-1 rounded-xl bg-vg-surface border border-vg-line shadow-[0_1px_0_var(--vg-edge)]",
            !isHost && "opacity-80",
          )}
          title={!isHost ? "Only the host can change the game mode" : undefined}
        >
          <button
            type="button"
            disabled={!isHost}
            onClick={() => isHost && onSelectMode("GUESS_AGENT")}
            className={cn(
              "px-3 py-1.5 rounded-lg text-xs font-display font-extrabold tracking-tight transition",
              isHost ? "cursor-pointer" : "cursor-not-allowed",
              !isCallouts
                ? "bg-vg-ink text-vg-canvas shadow-xs"
                : "text-vg-ink-muted hover:text-vg-ink disabled:hover:text-vg-ink-muted",
            )}
          >
            Guess the Agent
          </button>
          <button
            type="button"
            disabled={!isHost}
            onClick={() => isHost && onSelectMode("CALLOUTS")}
            className={cn(
              "px-3 py-1.5 rounded-lg text-xs font-display font-extrabold tracking-tight transition",
              isHost ? "cursor-pointer" : "cursor-not-allowed",
              isCallouts
                ? "bg-vg-accent text-[#FAF7F0] shadow-xs"
                : "text-vg-ink-muted hover:text-vg-ink disabled:hover:text-vg-ink-muted",
            )}
          >
            Callouts
          </button>
        </div>

        <span className="text-xs font-medium text-vg-ink-muted">
          {targetLabel}
          {!isHost && " · Host chooses mode"}
        </span>
      </div>

      <span
        className={
          ready
            ? "text-xs font-semibold text-vg-mint bg-vg-mint-bg px-2.5 py-1 rounded-full"
            : "text-xs font-semibold text-vg-ink-muted bg-vg-surface px-2.5 py-1 rounded-full border border-vg-line"
        }
      >
        {ready
          ? "Table ready"
          : isCallouts
            ? `Need ${4 - memberCount} more`
            : "Waiting for rival"}
      </span>
    </div>
  );
}
