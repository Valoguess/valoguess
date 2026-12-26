"use client";

import { motion } from "framer-motion";
import { Crown, Disc3, Play } from "lucide-react";
import { ThirdWheelGameDTO } from "@/types/thirdWheel";
import { cn } from "@/lib/utils";

interface ThirdWheelStagingProps {
  game: ThirdWheelGameDTO;
  myId?: string;
  onStart: () => void;
}

const CLUE_LABELS: Record<string, string> = {
  HYBRID: "Hybrid (Presets + Custom)",
  PRESET_ONLY: "Presets only",
  CUSTOM_ONLY: "Custom only",
};

export function ThirdWheelStaging({
  game,
  myId,
  onStart,
}: ThirdWheelStagingProps) {
  const isHost = game.hostId === myId;
  const s = game.settings;

  const summaryItems = [
    { label: "Rounds", value: `${s.rounds}` },
    { label: "Scoring", value: s.scoringMode === "SPLIT" ? "Split" : "Stump" },
    { label: "Clue deck", value: CLUE_LABELS[s.clueSource] ?? s.clueSource },
    { label: "Board", value: `${s.boardSize} agents` },
    { label: "Clues / round", value: `${s.cluesPerRound}` },
    { label: "Guesses / round", value: `${s.guessesPerRound}` },
    {
      label: "Timer",
      value: s.turnTimeSec > 0 ? `${s.turnTimeSec}s` : "Off",
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28 }}
      className="w-full max-w-2xl mx-auto px-3 sm:px-5 py-6"
    >
      <div className="third-wheel-tray p-5 sm:p-6 flex flex-col gap-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-black tracking-tight text-vg-ink">
              Ready to deal
            </h1>
            <p className="text-sm text-vg-ink-muted mt-1">
              Everyone gets an equal turn as Third Wheel. Pick sharp clues, bait the wrong guesses, and stay one step ahead.
            </p>
          </div>
          <span className="h-11 w-11 rounded-2xl bg-vg-brass/18 border border-vg-brass/45 flex items-center justify-center shrink-0">
            <Disc3 className="h-5 w-5 text-vg-brass" />
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {game.players.map((player) => {
            const isMe = player.id === myId;
            const isLeader = player.id === game.hostId;
            return (
              <div
                key={player.id}
                className={cn(
                  "card-standee px-3.5 py-3 flex items-center justify-between gap-2",
                  isMe ? "ring-2 ring-vg-accent" : "ring-1 ring-vg-card-border",
                )}
              >
                <div className="min-w-0">
                  <div className="font-display text-sm font-black text-vg-card-ink truncate">
                    {player.name}
                  </div>
                  <div className="flex items-center gap-1 mt-0.5">
                    {isMe && (
                      <span className="text-[10px] font-display font-black uppercase text-vg-accent">
                        You
                      </span>
                    )}
                    {isLeader && (
                      <span className="inline-flex items-center gap-0.5 text-[10px] font-display font-black uppercase text-vg-brass">
                        <Crown className="h-2.5 w-2.5" />
                        Host
                      </span>
                    )}
                    {!isMe && !isLeader && (
                      <span className="text-[10px] font-semibold text-vg-card-muted">
                        Seated
                      </span>
                    )}
                  </div>
                </div>
                <span className="h-2 w-2 rounded-full bg-vg-mint shrink-0" />
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-3 border-t border-vg-line">
          {summaryItems.map((item) => (
            <div
              key={item.label}
              className="rounded-xl bg-vg-well border border-vg-line px-3 py-2"
            >
              <div className="text-[10px] font-semibold text-vg-ink-muted uppercase tracking-wide">
                {item.label}
              </div>
              <div className="font-display text-xs font-black text-vg-ink mt-0.5">
                {item.value}
              </div>
            </div>
          ))}
        </div>

        {isHost ? (
          <button
            type="button"
            onClick={onStart}
            className="w-full py-3.5 px-5 token-btn-red text-sm font-display font-black tracking-tight inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Play className="h-4 w-4" />
            <span>Deal Round 1</span>
          </button>
        ) : (
          <div className="w-full py-3 px-4 rounded-xl bg-vg-surface-alt border border-vg-line text-center text-xs font-semibold text-vg-ink-muted">
            Waiting for host to deal Round 1…
          </div>
        )}
      </div>
    </motion.div>
  );
}
