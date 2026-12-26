"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Check, Disc3, X } from "lucide-react";
import { ThirdWheelGameDTO } from "@/types/thirdWheel";
import { AGENTS } from "@/consts/agents";
import { AgentPortrait } from "@/components/AgentPortrait";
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
    <div className="w-full max-w-2xl mx-auto px-3 sm:px-5 py-4">
      <div className="third-wheel-tray p-4 sm:p-5 flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-5">
          <div className="[perspective:1200px] shrink-0">
            <motion.div
              initial={{ rotateY: 180, scale: 0.9 }}
              animate={{ rotateY: 0, scale: 1 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              style={{ transformStyle: "preserve-3d" }}
              className="relative h-36 w-28 sm:h-40 sm:w-32"
            >
              <div
                style={{ backfaceVisibility: "hidden" }}
                className="absolute inset-0 rounded-2xl overflow-hidden bg-vg-card-frame border-2 border-[#E5A93C] shadow-lg flex flex-col"
              >
                <div className="relative flex-1 bg-[#1D1E20] overflow-hidden">
                  {secretAgent && (
                    <AgentPortrait
                      src={secretAgent.iconPath}
                      alt={secretAgent.name}
                      className="h-full w-full object-cover object-top"
                    />
                  )}
                </div>
                <div className="px-2 py-1.5 text-center bg-vg-card-frame border-t border-[#E5A93C]/40">
                  <span className="font-display text-xs font-black text-vg-card-ink truncate block">
                    {secretAgent?.name ?? "Unknown"}
                  </span>
                </div>
              </div>

              <div
                style={{
                  backfaceVisibility: "hidden",
                  transform: "rotateY(180deg)",
                }}
                className="absolute inset-0 rounded-2xl bg-[#23262B] border-2 border-[#E5A93C] shadow-lg flex flex-col items-center justify-center gap-2"
              >
                <Disc3 className="h-10 w-10 text-[#E5A93C]" />
                <span className="font-mono text-[10px] font-bold text-[#E5A93C] tracking-widest">
                  SECRET
                </span>
              </div>
            </motion.div>
          </div>

          <div className="flex-1 w-full flex flex-col gap-3 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h1 className="font-display text-xl sm:text-2xl font-black text-vg-ink leading-tight">
                  Round {state.roundNumber}: {secretAgent?.name ?? "Unknown"}
                </h1>
                {secretAgent && (
                  <p className="text-xs font-medium text-vg-ink-muted mt-0.5">
                    {secretAgent.role} · {secretAgent.origin} ·{" "}
                    {secretAgent.powerSource}
                  </p>
                )}
              </div>

              <div className="rounded-xl bg-vg-brass/15 border border-vg-brass/50 px-3 py-1.5 flex items-center gap-2 shrink-0">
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

            <div className="flex flex-col gap-1.5">
              {Object.entries(latestRound?.guesserResults ?? {}).map(
                ([guesserId, result], idx) => {
                  const player = game.players.find((p) => p.id === guesserId);
                  return (
                    <motion.div
                      key={guesserId}
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        delay: 0.3 + idx * 0.08,
                        duration: 0.24,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className="card-standee px-3 py-2 flex items-center justify-between gap-2"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={cn(
                            "h-6 w-6 rounded-full flex items-center justify-center shrink-0",
                            result.solved
                              ? "bg-[#147555] text-[#FAF7F0]"
                              : "bg-vg-accent text-[#FAF7F0]",
                          )}
                        >
                          {result.solved ? (
                            <Check className="h-3.5 w-3.5 stroke-[3]" />
                          ) : (
                            <X className="h-3.5 w-3.5 stroke-[3]" />
                          )}
                        </span>
                        <div className="min-w-0">
                          <div className="font-display text-xs sm:text-sm font-black text-vg-card-ink truncate">
                            {player?.name ?? "Guesser"}
                          </div>
                          <div className="text-[11px] text-vg-card-muted truncate">
                            {result.guesses.length === 0
                              ? "Passed without guessing"
                              : result.guesses
                                  .map((g) => {
                                    const name = g.agentId
                                      ? (agentMap.get(g.agentId)?.name ??
                                        g.agentId)
                                      : "Hidden";
                                    return `${name} (${g.correct ? "correct" : "miss"})`;
                                  })
                                  .join(" · ")}
                          </div>
                        </div>
                      </div>

                      <span
                        className={cn(
                          "font-mono text-sm font-black tabular-nums shrink-0",
                          result.pointsEarned > 0
                            ? "text-vg-mint"
                            : "text-vg-card-muted",
                        )}
                      >
                        +{result.pointsEarned}
                      </span>
                    </motion.div>
                  );
                },
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2">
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
              className="w-full py-2.5 px-4 token-btn-red text-sm font-display font-black inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{isFinalRound ? "Final results" : "Next round"}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <div className="text-center text-xs font-semibold text-vg-ink-muted py-0.5">
              {isFinalRound
                ? "Calculating final podium…"
                : "Dealing next round shortly…"}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
