"use client";

import { motion } from "framer-motion";
import { Crown, Disc3, RotateCcw, Home } from "lucide-react";
import { ThirdWheelGameDTO } from "@/types/thirdWheel";
import { AGENTS } from "@/consts/agents";
import { cn } from "@/lib/utils";

interface ThirdWheelResultViewProps {
  game: ThirdWheelGameDTO;
  isHost: boolean;
  onRematch: () => void;
  onBackToLobby: () => void;
}

const agentMap = new Map(AGENTS.map((agent) => [agent.id, agent]));

export function ThirdWheelResultView({
  game,
  isHost,
  onRematch,
  onBackToLobby,
}: ThirdWheelResultViewProps) {
  const state = game.state;
  const result = state?.result;
  if (!state || !result) return null;

  const rankedPlayers = [...game.players].sort(
    (a, b) => (result.scores[b.id] ?? 0) - (result.scores[a.id] ?? 0),
  );
  const winnerIdSet = new Set(result.winnerIds);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="w-full max-w-4xl mx-auto px-3 sm:px-5 py-6 flex flex-col gap-5"
    >
      <div className="board-tray p-5 sm:p-6 flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-black tracking-tight text-vg-ink">
              {result.result === "TIE" ? "Split podium" : "Match complete"}
            </h1>
            <p className="text-sm text-vg-ink-muted mt-0.5">
              {result.reason === "FORFEIT"
                ? "Match ended early because a player left the table."
                : `${state.roundHistory.length} round${state.roundHistory.length === 1 ? "" : "s"} played · ${game.settings.scoringMode === "SPLIT" ? "Split" : "Stump"} scoring`}
            </p>
          </div>

          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-vg-brass/18 border border-vg-brass/45 text-xs font-display font-black text-vg-ink">
            <Disc3 className="h-3.5 w-3.5 text-vg-brass" />
            <span>Third Wheel</span>
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {rankedPlayers.map((player, index) => {
            const isWinner = winnerIdSet.has(player.id);
            const score = result.scores[player.id] ?? 0;
            return (
              <motion.div
                key={player.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.06 }}
                className={cn(
                  "card-standee p-4 flex flex-col gap-2",
                  isWinner
                    ? "ring-2 ring-[#E5A93C] bg-vg-brass/12"
                    : "ring-1 ring-vg-card-border",
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-vg-card-muted">
                    #{index + 1}
                  </span>
                  {isWinner && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#E5A93C] text-[#1D1E20] text-[10px] font-display font-black uppercase">
                      <Crown className="h-2.5 w-2.5" />
                      {result.result === "TIE" ? "Tie" : "Winner"}
                    </span>
                  )}
                </div>
                <div className="font-display text-lg font-black text-vg-card-ink truncate">
                  {player.name}
                </div>
                <div className="font-mono text-2xl font-black text-vg-card-ink tabular-nums">
                  {score}{" "}
                  <span className="text-xs font-sans font-semibold text-vg-card-muted">
                    pts
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2.5 pt-2">
          {isHost && (
            <button
              type="button"
              onClick={onRematch}
              className="flex-1 sm:flex-none px-5 py-2.5 token-btn-red text-sm font-display font-black inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Play again</span>
            </button>
          )}
          <button
            type="button"
            onClick={onBackToLobby}
            className="flex-1 sm:flex-none px-5 py-2.5 token-btn-surface text-sm font-display font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Home className="h-4 w-4" />
            <span>Back to lobby</span>
          </button>
        </div>
      </div>

      {state.roundHistory.length > 0 && (
        <div className="board-tray p-4 sm:p-5 flex flex-col gap-3">
          <h2 className="font-display text-base font-black text-vg-ink">
            Round ledger
          </h2>
          <div className="flex flex-col gap-3">
            {state.roundHistory.map((round) => {
              const secretAgent = agentMap.get(round.secretAgent);
              const twName =
                game.players.find((p) => p.id === round.thirdWheelId)?.name ??
                "Third Wheel";
              return (
                <div
                  key={round.roundNumber}
                  className="card-standee p-3.5 sm:p-4 flex flex-col gap-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-vg-card-border pb-2.5">
                    <div className="flex items-center gap-2.5">
                      {secretAgent && (
                        <img
                          src={secretAgent.iconPath}
                          alt={secretAgent.name}
                          className="h-10 w-10 rounded-lg object-cover object-top bg-vg-well border border-vg-card-border"
                        />
                      )}
                      <div>
                        <div className="font-display text-sm font-black text-vg-card-ink">
                          Round {round.roundNumber} ·{" "}
                          {secretAgent?.name ?? round.secretAgent}
                        </div>
                        <div className="text-xs text-vg-card-muted">
                          Third Wheel: {twName} (+{round.thirdWheelPointsEarned}{" "}
                          pts)
                        </div>
                      </div>
                    </div>
                  </div>

                  {round.clues.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {round.clues.map((clue) => (
                        <span
                          key={clue.id}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-vg-card-chip border border-vg-card-border text-xs text-vg-card-ink"
                        >
                          <span className="font-medium truncate max-w-[220px]">
                            {clue.text}
                          </span>
                          <span
                            className={cn(
                              "px-1.5 py-0.5 rounded text-[9px] font-display font-black",
                              clue.answer === "YES"
                                ? "bg-[#147555] text-[#FAF7F0]"
                                : clue.answer === "NO"
                                  ? "bg-vg-accent text-[#FAF7F0]"
                                  : "bg-[#E5A93C] text-[#1D1E20]",
                            )}
                          >
                            {clue.answer}
                          </span>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </motion.div>
  );
}
