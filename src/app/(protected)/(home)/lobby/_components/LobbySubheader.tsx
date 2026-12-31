"use client";

import { LogOut } from "lucide-react";
import { Party } from "@/types/party";
import { cn } from "@/lib/utils";

export type LobbySelectedMode =
  | "SOLO_DAILY"
  | "GUESS_AGENT"
  | "THIRD_WHEEL"
  | "CALLOUTS";

interface LobbySubheaderProps {
  party: Party | null;
  isHost: boolean;
  selectedMode: LobbySelectedMode;
  onSelectMode: (mode: LobbySelectedMode) => void;
  onLeaveParty?: () => void;
}

const MODE_OPTIONS: {
  id: LobbySelectedMode;
  label: string;
  seats: string;
  maxPlayers: number;
  activeClass: string;
}[] = [
  {
    id: "SOLO_DAILY",
    label: "Daily Solo",
    seats: "1P",
    maxPlayers: 1,
    activeClass: "bg-[#147555] text-[#FAF7F0] shadow-xs",
  },
  {
    id: "GUESS_AGENT",
    label: "Guess the Agent",
    seats: "2P",
    maxPlayers: 2,
    activeClass: "bg-vg-ink text-vg-canvas shadow-xs",
  },
  {
    id: "THIRD_WHEEL",
    label: "Third Wheel",
    seats: "3P",
    maxPlayers: 3,
    activeClass: "bg-vg-brass text-[#1D1E20] shadow-xs",
  },
  {
    id: "CALLOUTS",
    label: "Callouts",
    seats: "4–10P",
    maxPlayers: 10,
    activeClass: "bg-vg-accent text-[#FAF7F0] shadow-xs",
  },
];

export function LobbySubheader({
  party,
  isHost,
  selectedMode,
  onSelectMode,
  onLeaveParty,
}: LobbySubheaderProps) {
  const memberCount = party?.members?.length || 1;
  const isSoloDaily = selectedMode === "SOLO_DAILY";
  const isCallouts = selectedMode === "CALLOUTS";
  const isThirdWheel = selectedMode === "THIRD_WHEEL";

  const ready = isSoloDaily
    ? memberCount === 1
    : isThirdWheel
      ? memberCount === 3
      : isCallouts
        ? memberCount >= 4
        : memberCount >= 2;

  const targetLabel = isSoloDaily
    ? "1p daily challenges · resets 00:00 UTC"
    : isThirdWheel
      ? `3p mindgame · ${memberCount}/3 seated`
      : isCallouts
        ? `4–10 players · ${memberCount}/10 seated`
        : `1v1 duel · ${memberCount}/2 seated`;

  const statusText = isSoloDaily
    ? "Solo ready"
    : ready
      ? "Table ready"
      : isThirdWheel
        ? memberCount < 3
          ? `Need ${3 - memberCount} more`
          : `Remove ${memberCount - 3} to play 3P`
        : isCallouts
          ? `Need ${4 - memberCount} more`
          : "Waiting for rival";

  return (
    <div className="relative z-20 px-3 sm:px-8 pt-3 sm:pt-4 pb-1 flex flex-wrap items-center justify-between gap-2.5 sm:gap-3 max-w-4xl mx-auto w-full shrink-0 select-none">
      <div className="flex items-center gap-3 flex-wrap">
        <div
          className={cn(
            "inline-flex p-1 rounded-xl bg-vg-surface border border-vg-line shadow-[0_1px_0_var(--vg-edge)] flex-wrap sm:flex-nowrap gap-0.5",
            !isHost && "opacity-80",
          )}
          title={!isHost ? "Only the host can change the game mode" : undefined}
        >
          {MODE_OPTIONS.map((option) => {
            const active = selectedMode === option.id;
            const exceedsLimit = memberCount > option.maxPlayers;
            const disabled = !isHost || exceedsLimit;
            return (
              <button
                key={option.id}
                type="button"
                disabled={disabled}
                onClick={() => !disabled && onSelectMode(option.id)}
                title={
                  exceedsLimit
                    ? `${option.label} supports up to ${option.maxPlayers} players`
                    : undefined
                }
                className={cn(
                  "px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-display font-extrabold tracking-tight transition inline-flex items-center gap-1.5 whitespace-nowrap",
                  !disabled ? "cursor-pointer" : "cursor-not-allowed opacity-45",
                  active
                    ? option.activeClass
                    : "text-vg-ink-muted hover:text-vg-ink disabled:hover:text-vg-ink-muted",
                )}
              >
                <span>{option.label}</span>
                {option.id === "THIRD_WHEEL" && (
                  <span
                    className={cn(
                      "font-mono text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-md",
                      active
                        ? "bg-[#1D1E20] text-[#E5A93C]"
                        : "bg-vg-brass/20 text-vg-brass border border-vg-brass/40",
                    )}
                  >
                    Beta
                  </span>
                )}
                <span
                  className={cn(
                    "font-mono text-[10px] font-bold px-1.5 py-0.5 rounded-md tabular-nums",
                    active
                      ? option.id === "THIRD_WHEEL"
                        ? "bg-[#1D1E20]/15 text-[#1D1E20]"
                        : option.id === "CALLOUTS" || option.id === "SOLO_DAILY"
                          ? "bg-[#FAF7F0]/20 text-[#FAF7F0]"
                          : "bg-vg-canvas/20 text-vg-canvas"
                      : "bg-vg-surface-alt text-vg-ink-muted",
                  )}
                >
                  {option.seats}
                </span>
              </button>
            );
          })}
        </div>

        <span className="text-xs font-medium text-vg-ink-muted">
          {targetLabel}
          {!isHost && " · Host chooses mode"}
        </span>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <span
          className={
            ready
              ? "text-xs font-semibold text-vg-mint bg-vg-mint-bg px-2.5 py-1 rounded-full"
              : "text-xs font-semibold text-vg-ink-muted bg-vg-surface px-2.5 py-1 rounded-full border border-vg-line"
          }
        >
          {statusText}
        </span>

        {party?.id && onLeaveParty && (
          <button
            type="button"
            onClick={onLeaveParty}
            title="Leave party"
            className="px-2.5 py-1 rounded-full border border-vg-accent/35 bg-vg-accent/10 text-vg-accent hover:bg-vg-accent hover:text-[#FAF7F0] text-xs font-semibold inline-flex items-center gap-1.5 transition cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Leave</span>
          </button>
        )}
      </div>
    </div>
  );
}
