"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Check, Disc3, X } from "lucide-react";
import { ThirdWheelGameDTO } from "@/types/thirdWheel";
import { AGENTS } from "@/consts/agents";
import { serverNow } from "@/socket/clock";
import { cn } from "@/lib/utils";

interface ThirdWheelRoundRevealProps {
  game: ThirdWheelGameDTO;
  isHost: boolean;
  onNextRound: () => void;
}

const agentMap = new Map(AGENTS.map((agent) => [agent.id, agent]));

export function ThirdWheelRoundReveal({
  game,
  isHost,
  onNextRound,
}: ThirdWheelRoundRevealProps) {
  const state = game.state;
  const [progress, setProgress] = useState(100);

  useEffect(() => {
    const endTime = state?.turnEndTime;
    if (!endTime) return;
    const totalMs = 6000;
    const id = setInterval(() => {
      const left = Math.max(0, endTime - serverNow());
      setProgress(Math.min(100, (left / totalMs) * 100));
    }, 80);
    return () => clearInterval(id);
  }, [state?.turnEndTime]);

  if (!state) return null;

  const latestRound = state.roundHistory[state.roundHistory.length - 1];
  const secretId = latestRound?.secretAgent ?? state.secretAgent ?? "";
  const secretAgent = agentMap.get(secretId);
  const thirdWheelPlayer = game.players.find(
    (p) => p.id === (latestRound?.thirdWheelId ?? state.thirdWheelId),
  );
  const isFinalRound = state.roundNumber >= state.totalRounds;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 360, damping: 28 }}
      className="w-full max-w-2xl mx-auto px-3 sm:px-5 py-6"
    >
      <div className="board-tray p-5 sm:p-6 flex flex-col gap-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {secretAgent && (
              <div className="h-20 w-20 rounded-2xl overflow-hidden bg-vg-well border-2 border-[#E5A93C] shrink-0 shadow-md">
                <img
                  src={secretAgent.iconPath}
                  alt={secretAgent.name}
                  className="h-full w-full object-cover object-top"
                />
              </div>
            )}
            <div>
              <span className="text-xs font-mono font-bold text-vg-ink-muted uppercase">
                Round {state.roundNumber} reveal
              </span>
              <h1 className="font-display text-2xl sm:text-3xl font-black text-vg-ink leading-tight">
                {secretAgent?.name ?? "Unknown"}
              </h1>
              {secretAgent && (
                <p className="text-xs font-medium text-vg-ink-muted mt-0.5">
                  {secretAgent.role} · {secretAgent.origin} ·{" "}
                  {secretAgent.powerSource}
                </p>
              )}
            </div>
          </div>

          <div className="rounded-xl bg-vg-brass/15 border border-vg-brass/50 px-3.5 py-2.5 flex items-center gap-2.5 self-start sm:self-auto">
            <Disc3 className="h-4 w-4 text-vg-brass shrink-0" />
            <div className="leading-tight">
              <div className="text-[11px] font-display font-black text-vg-ink">
                {thirdWheelPlayer?.name ?? "Third Wheel"}
              </div>
              <div className="text-[11px] font-mono font-bold text-vg-brass tabular-nums">
                +{latestRound?.thirdWheelPointsEarned ?? 0} pts
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          {Object.entries(latestRound?.guesserResults ?? {}).map(
            ([guesserId, result]) => {
              const player = game.players.find((p) => p.id === guesserId);
              return (
                <div
                  key={guesserId}
                  className="card-standee px-3.5 py-3 flex flex-wrap items-center justify-between gap-2.5"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={cn(
                        "h-7 w-7 rounded-full flex items-center justify-center shrink-0",
                        result.solved
                          ? "bg-[#147555] text-[#FAF7F0]"
                          : "bg-vg-accent text-[#FAF7F0]",
                      )}
                    >
                      {result.solved ? (
                        <Check className="h-4 w-4 stroke-[3]" />
                      ) : (
                        <X className="h-4 w-4 stroke-[3]" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <div className="font-display text-sm font-black text-vg-card-ink truncate">
                        {player?.name ?? "Guesser"}
                      </div>
                      <div className="text-xs text-vg-card-muted">
                        {result.guesses.length === 0
                          ? "Passed without guessing"
                          : result.guesses
                              .map((g) => {
                                const name = g.agentId
                                  ? (agentMap.get(g.agentId)?.name ?? g.agentId)
                                  : "Hidden";
                                return `${name} (${g.correct ? "correct" : "miss"})`;
                              })
                              .join(" · ")}
                      </div>
                    </div>
                  </div>

                  <span
                    className={cn(
                      "font-mono text-sm font-black tabular-nums",
                      result.pointsEarned > 0
                        ? "text-vg-mint"
                        : "text-vg-card-muted",
                    )}
                  >
                    +{result.pointsEarned} pts
                  </span>
                </div>
              );
            },
          )}
        </div>

        <div className="flex flex-col gap-2.5">
          <div className="h-1.5 w-full rounded-full bg-vg-well overflow-hidden">
            <div
              className="h-full bg-[#E5A93C] transition-[width] duration-75"
              style={{ width: `${progress}%` }}
            />
          </div>

          {isHost ? (
            <button
              type="button"
              onClick={onNextRound}
              className="w-full py-3 px-4 token-btn-red text-sm font-display font-black inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{isFinalRound ? "Final results" : "Next round"}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <div className="text-center text-xs font-semibold text-vg-ink-muted py-1">
              {isFinalRound
                ? "Calculating final podium…"
                : "Dealing next round shortly…"}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
