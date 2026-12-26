"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Crown, Home, RotateCcw } from "lucide-react";
import { ThirdWheelGameDTO } from "@/types/thirdWheel";
import { AGENTS } from "@/consts/agents";
import { getPlayerBanner } from "@/consts";
import { usePartyStore } from "@/store/partyStore";
import { useAuthStore } from "@/store/authStore";
import { AgentPortrait } from "@/components/AgentPortrait";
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
  const [showLedger, setShowLedger] = useState(false);
  const { party } = usePartyStore();
  const { user } = useAuthStore();
  const state = game.state;
  const result = state?.result;
  if (!state || !result) return null;

  const rankedPlayers = [...game.players].sort(
    (a, b) => (result.scores[b.id] ?? 0) - (result.scores[a.id] ?? 0),
  );
  const winnerIdSet = new Set(result.winnerIds);

  const computedRanks = new Map<string, number>();
  let prevScore: number | null = null;
  let currentRank = 1;
  rankedPlayers.forEach((player, idx) => {
    const score = result.scores[player.id] ?? 0;
    if (prevScore === null || score < prevScore) {
      currentRank = idx + 1;
    }
    computedRanks.set(player.id, winnerIdSet.has(player.id) ? 1 : currentRank);
    prevScore = score;
  });

  const orderedForPodium = [
    rankedPlayers[1],
    rankedPlayers[0],
    rankedPlayers[2],
  ].filter(Boolean) as (typeof rankedPlayers)[number][];

  const podiumSlots = orderedForPodium.map((player) => {
    const rank = computedRanks.get(player.id) ?? 1;
    const isWinner = winnerIdSet.has(player.id);
    return {
      player,
      rank,
      isWinner,
      height: isWinner ? "sm:pt-0" : rank === 2 ? "sm:pt-8" : "sm:pt-12",
      delay: isWinner ? 0.24 : rank === 2 ? 0.14 : 0.05,
    };
  });

  return (
    <div className="w-full max-w-3xl mx-auto px-3 sm:px-5 py-4 flex flex-col gap-3">
      <div className="third-wheel-tray p-4 sm:p-6 flex flex-col gap-5">
        <div className="flex flex-col gap-0.5">
          <h1 className="font-display text-2xl sm:text-3xl font-black tracking-tight text-vg-ink">
            {result.result === "TIE" ? "Split podium" : "Match complete"}
          </h1>
          <p className="text-xs sm:text-sm text-vg-ink-muted">
            {result.reason === "FORFEIT"
              ? "Match ended early because a player left the table."
              : `${state.roundHistory.length} round${state.roundHistory.length === 1 ? "" : "s"} played · ${game.settings.scoringMode === "SPLIT" ? "Split" : "Stump"} scoring`}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
          {podiumSlots.map(({ player, rank, isWinner, height, delay }) => {
            const score = result.scores[player.id] ?? 0;
            const member = party?.members.find((m) => m.id === player.id);
            const isMe = player.id === user?.id;
            const bannerObj = getPlayerBanner(
              member?.banner ?? (isMe ? user?.banner : undefined),
            );
            const bannerSrc = bannerObj.largePath || bannerObj.cardPath;
            const avatarSrc =
              member?.image || (isMe ? user?.image : undefined) || bannerObj.cardPath;
            return (
              <div key={player.id} className={height}>
                <motion.div
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.36,
                    delay,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className={cn(
                    "relative overflow-hidden rounded-2xl border p-4 flex flex-col justify-between bg-[#181A1C] shadow-md",
                    isWinner
                      ? "border-[#E5A93C] ring-2 ring-[#E5A93C] min-h-[240px]"
                      : rank === 2
                        ? "border-vg-card-border min-h-[205px]"
                        : "border-vg-card-border min-h-[180px]",
                  )}
                >
                  <img
                    src={bannerSrc}
                    alt=""
                    className="absolute inset-0 h-full w-full object-cover object-center"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#181A1C] via-[#181A1C]/55 to-[#181A1C]/20" />

                  <div className="relative z-10 flex items-center justify-between">
                    <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-[#181A1C]/75 text-[#F3EFE6] backdrop-blur-[2px]">
                      #{rank}
                    </span>
                    {isWinner && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#E5A93C] text-[#1D1E20] text-[10px] font-display font-black uppercase">
                        <Crown className="h-2.5 w-2.5" />
                        {result.result === "TIE" ? "Tie" : "Winner"}
                      </span>
                    )}
                  </div>

                  <div className="relative z-10 flex flex-col gap-2.5 mt-auto">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="h-10 w-10 rounded-full overflow-hidden border-2 border-[#FAF7F0]/80 bg-[#181A1C] shrink-0">
                        <img
                          src={avatarSrc}
                          alt={player.name}
                          className="h-full w-full object-cover object-top"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="font-display text-base font-black text-[#FAF7F0] truncate leading-tight">
                          {player.name}
                        </div>
                        <div className="font-mono text-xl font-black text-[#E5A93C] tabular-nums leading-tight">
                          {score}{" "}
                          <span className="text-[11px] font-sans font-semibold text-[#DDD6C7]">
                            pts
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
          <div className="flex items-center gap-2">
            {isHost && (
              <button
                type="button"
                onClick={onRematch}
                className="px-5 py-2.5 token-btn-red text-sm font-display font-black inline-flex items-center gap-2 cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Play again</span>
              </button>
            )}
            <button
              type="button"
              onClick={onBackToLobby}
              className="px-5 py-2.5 token-btn-surface text-sm font-display font-bold inline-flex items-center gap-2 cursor-pointer"
            >
              <Home className="h-4 w-4" />
              <span>Lobby</span>
            </button>
          </div>

          {state.roundHistory.length > 0 && (
            <button
              type="button"
              onClick={() => setShowLedger((prev) => !prev)}
              className="px-3.5 py-2 token-btn-surface text-xs font-display font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span>Round ledger ({state.roundHistory.length})</span>
              <ChevronDown
                className={cn(
                  "h-3.5 w-3.5 transition-transform",
                  showLedger && "rotate-180",
                )}
              />
            </button>
          )}
        </div>
      </div>

      <AnimatePresence initial={false}>
        {showLedger && state.roundHistory.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22 }}
            className="overflow-hidden"
          >
            <div className="third-wheel-tray p-3.5 sm:p-4 flex flex-col gap-2.5 max-h-[260px] overflow-y-auto">
              {state.roundHistory.map((round) => {
                const secretAgent = agentMap.get(round.secretAgent);
                const twName =
                  game.players.find((p) => p.id === round.thirdWheelId)?.name ??
                  "Third Wheel";
                return (
                  <div
                    key={round.roundNumber}
                    className="card-standee p-3 flex flex-col gap-2"
                  >
                    <div className="flex items-center gap-2.5">
                      {secretAgent && (
                        <div className="relative h-9 w-9 rounded-lg overflow-hidden bg-vg-well border border-vg-card-border shrink-0">
                          <AgentPortrait
                            src={secretAgent.iconPath}
                            alt={secretAgent.name}
                            className="h-full w-full object-cover object-top"
                          />
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="font-display text-xs sm:text-sm font-black text-vg-card-ink">
                          Round {round.roundNumber} ·{" "}
                          {secretAgent?.name ?? round.secretAgent}
                        </div>
                        <div className="text-[11px] text-vg-card-muted">
                          Third Wheel: {twName} (+{round.thirdWheelPointsEarned}{" "}
                          pts)
                        </div>
                      </div>
                    </div>

                    {round.clues.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {round.clues.map((clue) => (
                          <span
                            key={clue.id}
                            className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-vg-card-chip border border-vg-card-border text-[11px] text-vg-card-ink"
                          >
                            <span className="font-medium truncate max-w-[190px]">
                              {clue.text}
                            </span>
                            <span
                              className={cn(
                                "px-1 py-0.5 rounded text-[9px] font-display font-black",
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
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
