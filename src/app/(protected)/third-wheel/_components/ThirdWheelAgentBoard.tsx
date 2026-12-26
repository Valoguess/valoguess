"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Check,
  Crosshair,
  Disc3,
  Eraser,
  Flag,
  Lock,
  X,
} from "lucide-react";
import { ThirdWheelGameDTO } from "@/types/thirdWheel";
import { AGENTS } from "@/consts/agents";
import { cn } from "@/lib/utils";

interface ThirdWheelAgentBoardProps {
  game: ThirdWheelGameDTO;
  myId?: string;
  eliminatedAgents: string[];
  onToggleEliminate: (agentId: string) => void;
  onClearEliminated: () => void;
  onSubmitGuess: (agentId: string) => void;
  onPassRound: () => void;
}

const agentMap = new Map(AGENTS.map((agent) => [agent.id, agent]));

export function ThirdWheelAgentBoard({
  game,
  myId,
  eliminatedAgents,
  onToggleEliminate,
  onClearEliminated,
  onSubmitGuess,
  onPassRound,
}: ThirdWheelAgentBoardProps) {
  const state = game.state;
  const [confirmGuessId, setConfirmGuessId] = useState<string | null>(null);

  if (!state) return null;

  const isThirdWheel = state.myRole === "THIRD_WHEEL";
  const myGuesserState = myId ? state.guesserStates[myId] : undefined;
  const otherGuesserEntry = Object.entries(state.guesserStates).find(
    ([id]) => id !== myId,
  );
  const otherGuesserName = otherGuesserEntry
    ? game.players.find((p) => p.id === otherGuesserEntry[0])?.name ?? "Rival"
    : "Rival";

  const canGuess =
    !isThirdWheel &&
    Boolean(myGuesserState) &&
    !myGuesserState!.solved &&
    !myGuesserState!.passed &&
    myGuesserState!.guessesRemaining > 0;

  const boardAgents = state.boardAgentIds
    .map((id) => agentMap.get(id))
    .filter((agent): agent is (typeof AGENTS)[number] => Boolean(agent));

  const secretAgent = state.secretAgent
    ? agentMap.get(state.secretAgent)
    : undefined;

  const myWrongGuesses = new Set(
    (myGuesserState?.guesses ?? [])
      .filter((g) => !g.correct && g.agentId)
      .map((g) => g.agentId as string),
  );

  const remainingCount = boardAgents.filter(
    (agent) =>
      !eliminatedAgents.includes(agent.id) && !myWrongGuesses.has(agent.id),
  ).length;

  const confirmAgent = confirmGuessId ? agentMap.get(confirmGuessId) : null;

  const guessesByAgentForThirdWheel = new Map<
    string,
    { name: string; correct: boolean }[]
  >();
  if (isThirdWheel) {
    for (const [guesserId, gs] of Object.entries(state.guesserStates)) {
      const name = game.players.find((p) => p.id === guesserId)?.name ?? "Guesser";
      for (const entry of gs.guesses) {
        if (!entry.agentId) continue;
        const list = guessesByAgentForThirdWheel.get(entry.agentId) ?? [];
        list.push({ name, correct: entry.correct });
        guessesByAgentForThirdWheel.set(entry.agentId, list);
      }
    }
  }

  const gridCols =
    boardAgents.length >= 25
      ? "grid-cols-3 sm:grid-cols-5 lg:grid-cols-6"
      : "grid-cols-3 sm:grid-cols-5";

  const handleConfirmGuess = () => {
    if (!confirmGuessId) return;
    onSubmitGuess(confirmGuessId);
    setConfirmGuessId(null);
  };

  return (
    <div className="flex flex-col gap-3 min-w-0 w-full">
      {isThirdWheel && secretAgent && (
        <div className="board-tray p-3.5 sm:p-4 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 border-vg-brass/65 bg-vg-brass/10">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-14 w-14 rounded-xl overflow-hidden bg-vg-well border-2 border-[#E5A93C] shrink-0">
              <img
                src={secretAgent.iconPath}
                alt={secretAgent.name}
                className="h-full w-full object-cover object-top"
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-display text-lg font-black text-vg-ink">
                  {secretAgent.name}
                </h2>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#E5A93C] text-[#1D1E20] text-[10px] font-display font-black uppercase tracking-wide">
                  <Lock className="h-2.5 w-2.5" />
                  Secret target
                </span>
              </div>
              <div className="flex items-center gap-1.5 flex-wrap mt-1.5">
                {[
                  secretAgent.role,
                  secretAgent.gender,
                  secretAgent.origin,
                  secretAgent.region,
                  secretAgent.powerSource,
                  String(secretAgent.releaseYear),
                ].map((fact) => (
                  <span
                    key={fact}
                    className="px-2 py-0.5 rounded-md bg-vg-surface border border-vg-line text-[11px] font-semibold text-vg-ink-soft"
                  >
                    {fact}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 text-xs font-display font-bold text-vg-brass shrink-0">
            <Disc3 className="h-4 w-4" />
            <span>Stump both guessers</span>
          </span>
        </div>
      )}

      {!isThirdWheel && myGuesserState?.solved && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="board-tray px-4 py-3 flex items-center justify-between gap-3 border-vg-mint/60 bg-vg-mint-bg"
        >
          <div className="flex items-center gap-2.5">
            <span className="h-7 w-7 rounded-full bg-[#147555] text-[#FAF7F0] flex items-center justify-center shrink-0">
              <Check className="h-4 w-4 stroke-[3]" />
            </span>
            <span className="font-display text-sm font-black text-vg-mint">
              Solved on clue {myGuesserState.solvedAtClueCount ?? state.clues.length}!
            </span>
          </div>
          <span className="text-xs font-medium text-vg-ink-muted">
            Waiting for {otherGuesserName}…
          </span>
        </motion.div>
      )}

      {!isThirdWheel &&
        myGuesserState &&
        !myGuesserState.solved &&
        (myGuesserState.passed || myGuesserState.guessesRemaining <= 0) && (
          <div className="board-tray px-4 py-3 flex items-center justify-between gap-3 border-vg-accent/50 bg-vg-accent/10">
            <span className="font-display text-sm font-black text-vg-accent">
              {myGuesserState.passed
                ? "You passed this round"
                : "No guesses remaining"}
            </span>
            <span className="text-xs font-medium text-vg-ink-muted">
              Waiting for {otherGuesserName}…
            </span>
          </div>
        )}

      <div className="board-tray p-3 sm:p-4 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-vg-line">
          <div className="flex items-center gap-2 flex-wrap">
            {isThirdWheel ? (
              <span className="text-xs font-display font-bold text-vg-ink-muted">
                Live board · {boardAgents.length} agents
              </span>
            ) : (
              <>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-vg-well border border-vg-line text-xs font-mono font-bold tabular-nums text-vg-ink">
                  <Crosshair className="h-3.5 w-3.5 text-vg-accent" />
                  <span>
                    {myGuesserState?.guessesRemaining ?? 0} guess
                    {(myGuesserState?.guessesRemaining ?? 0) === 1 ? "" : "es"} left
                  </span>
                </span>
                <span className="text-xs font-medium text-vg-ink-muted tabular-nums">
                  {remainingCount} active
                </span>
              </>
            )}
          </div>

          {!isThirdWheel && (
            <div className="flex items-center gap-2">
              {eliminatedAgents.length > 0 && (
                <button
                  type="button"
                  onClick={onClearEliminated}
                  className="px-2.5 py-1.5 token-btn-surface text-xs font-display font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Eraser className="h-3.5 w-3.5" />
                  <span>Clear stamps</span>
                </button>
              )}
              {canGuess && (
                <button
                  type="button"
                  onClick={onPassRound}
                  className="px-2.5 py-1.5 token-btn-surface text-xs font-display font-bold inline-flex items-center gap-1 hover:border-vg-accent hover:text-vg-accent cursor-pointer"
                >
                  <Flag className="h-3.5 w-3.5" />
                  <span>Pass</span>
                </button>
              )}
            </div>
          )}
        </div>

        <AnimatePresence>
          {canGuess && confirmAgent && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16 }}
              className="rounded-xl bg-vg-surface-alt border border-vg-accent/60 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5"
            >
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-lg overflow-hidden bg-vg-well border border-vg-line shrink-0">
                  <img
                    src={confirmAgent.iconPath}
                    alt={confirmAgent.name}
                    className="h-full w-full object-cover object-top"
                  />
                </div>
                <span className="text-xs sm:text-sm font-display font-black text-vg-ink">
                  Lock guess: {confirmAgent.name}?{" "}
                  <span className="font-mono font-semibold text-vg-ink-muted text-xs tabular-nums">
                    ({myGuesserState?.guessesRemaining} left)
                  </span>
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmGuessId(null)}
                  className="px-3 py-1.5 token-btn-surface text-xs font-display font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmGuess}
                  className="px-3.5 py-1.5 token-btn-red text-xs font-display font-black cursor-pointer"
                >
                  Confirm guess
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className={cn("grid gap-2 sm:gap-2.5", gridCols)}>
          {boardAgents.map((agent) => {
            const isEliminated =
              !isThirdWheel && eliminatedAgents.includes(agent.id);
            const isMiss = !isThirdWheel && myWrongGuesses.has(agent.id);
            const isSecret = isThirdWheel && state.secretAgent === agent.id;
            const guessTags = guessesByAgentForThirdWheel.get(agent.id) ?? [];

            return (
              <div
                key={agent.id}
                className={cn(
                  "card-standee relative overflow-hidden p-1.5 flex flex-col gap-1.5 transition",
                  isSecret && "ring-2 ring-[#E5A93C] bg-vg-brass/15",
                  confirmGuessId === agent.id && "ring-2 ring-vg-accent",
                )}
              >
                <button
                  type="button"
                  disabled={isThirdWheel || isMiss}
                  onClick={() => !isThirdWheel && !isMiss && onToggleEliminate(agent.id)}
                  className={cn(
                    "tile-well relative aspect-[4/5] w-full overflow-hidden rounded-md bg-vg-well block text-left",
                    !isThirdWheel && !isMiss ? "cursor-pointer" : "cursor-default",
                  )}
                  aria-label={
                    isThirdWheel
                      ? agent.name
                      : isEliminated
                        ? `Restore ${agent.name}`
                        : `Eliminate ${agent.name}`
                  }
                >
                  <img
                    src={agent.iconPath}
                    alt={agent.name}
                    className={cn(
                      "h-full w-full object-cover object-top transition duration-150",
                      (isEliminated || isMiss) && "grayscale opacity-35",
                    )}
                  />

                  {isEliminated && !isMiss && (
                    <span className="animate-stamp-in absolute inset-0 flex items-center justify-center pointer-events-none">
                      <span className="px-2 py-0.5 border-2 border-vg-accent bg-vg-surface/90 text-vg-accent font-display text-xs font-black tracking-widest rounded -rotate-12 shadow-sm">
                        OUT
                      </span>
                    </span>
                  )}

                  {isMiss && (
                    <span className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <span className="inline-flex items-center gap-0.5 px-2 py-0.5 bg-vg-accent text-[#FAF7F0] font-display text-[11px] font-black tracking-wider rounded -rotate-6 shadow-sm">
                        <X className="h-3 w-3 stroke-[3]" />
                        MISS
                      </span>
                    </span>
                  )}

                  {isSecret && (
                    <span className="absolute top-1.5 right-1.5 h-5 w-5 rounded-full bg-[#E5A93C] text-[#1D1E20] flex items-center justify-center shadow-sm">
                      <Lock className="h-3 w-3" />
                    </span>
                  )}

                  {isThirdWheel && guessTags.length > 0 && (
                    <div className="absolute bottom-1 left-1 right-1 flex flex-col gap-0.5">
                      {guessTags.map((tag, idx) => (
                        <span
                          key={`${tag.name}-${idx}`}
                          className={cn(
                            "px-1.5 py-0.5 rounded text-[9px] font-display font-black truncate shadow-xs",
                            tag.correct
                              ? "bg-[#147555] text-[#FAF7F0]"
                              : "bg-vg-accent text-[#FAF7F0]",
                          )}
                        >
                          {tag.name} · {tag.correct ? "SOLVED" : "MISS"}
                        </span>
                      ))}
                    </div>
                  )}
                </button>

                <div className="px-0.5 flex items-center justify-between gap-1">
                  <span className="font-display text-[11px] sm:text-xs font-black text-vg-card-ink truncate">
                    {agent.name}
                  </span>
                  {canGuess && !isMiss ? (
                    <button
                      type="button"
                      onClick={() => setConfirmGuessId(agent.id)}
                      className="px-1.5 py-0.5 rounded bg-vg-accent/15 hover:bg-vg-accent text-vg-accent hover:text-[#FAF7F0] text-[10px] font-display font-black transition cursor-pointer shrink-0"
                    >
                      Guess
                    </button>
                  ) : (
                    <span className="text-[10px] font-medium text-vg-card-muted truncate">
                      {agent.role}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
