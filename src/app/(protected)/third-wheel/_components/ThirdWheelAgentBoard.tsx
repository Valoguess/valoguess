"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Check,
  Crosshair,
  Disc3,
  Flag,
  Lock,
  RotateCcw,
  X,
} from "lucide-react";
import { ThirdWheelGameDTO } from "@/types/thirdWheel";
import { AGENTS, AgentRole } from "@/consts/agents";
import { AgentPortrait } from "@/components/AgentPortrait";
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
const ROLES: (AgentRole | "ALL")[] = [
  "ALL",
  "Duelist",
  "Initiator",
  "Controller",
  "Sentinel",
];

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
  const [selectedRole, setSelectedRole] = useState<AgentRole | "ALL">("ALL");
  const [guessMode, setGuessMode] = useState(false);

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

  const visibleAgents =
    selectedRole === "ALL"
      ? boardAgents
      : boardAgents.filter((a) => a.role === selectedRole);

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

  const gridClass =
    boardAgents.length >= 25
      ? "grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-9 xl:grid-cols-10 max-w-[1060px]"
      : boardAgents.length > 15
        ? "grid-cols-4 sm:grid-cols-5 lg:grid-cols-7 max-w-[820px]"
        : "grid-cols-3 min-[420px]:grid-cols-5 max-w-[600px]";

  const handleConfirmGuess = () => {
    if (!confirmGuessId) return;
    onSubmitGuess(confirmGuessId);
    setConfirmGuessId(null);
    setGuessMode(false);
  };

  const handleTileClick = (agentId: string, isMiss: boolean) => {
    if (isThirdWheel || isMiss) return;
    if (guessMode && canGuess) {
      setConfirmGuessId(agentId);
      return;
    }
    onToggleEliminate(agentId);
  };

  return (
    <div className="flex flex-col gap-2.5 min-w-0 min-h-0 h-full">
      {isThirdWheel && secretAgent && (
        <div className="board-tray px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5 border-vg-brass/65 bg-vg-brass/10 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-11 w-11 rounded-lg overflow-hidden bg-vg-well border-2 border-[#E5A93C] shrink-0">
              <AgentPortrait
                src={secretAgent.iconPath}
                alt={secretAgent.name}
                className="h-full w-full object-cover object-top"
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-display text-base font-black text-vg-ink leading-none">
                  {secretAgent.name}
                </h2>
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#E5A93C] text-[#1D1E20] text-[10px] font-display font-black uppercase tracking-wide">
                  <Lock className="h-2.5 w-2.5" />
                  Secret
                </span>
              </div>
              <div className="flex items-center gap-1 flex-wrap mt-1">
                {[
                  secretAgent.role,
                  secretAgent.gender,
                  secretAgent.origin,
                  secretAgent.powerSource,
                  String(secretAgent.releaseYear),
                ].map((fact) => (
                  <span
                    key={fact}
                    className="px-1.5 py-0.5 rounded bg-vg-surface border border-vg-line text-[10px] font-semibold text-vg-ink-soft leading-none"
                  >
                    {fact}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-display font-bold text-vg-brass shrink-0">
            <Disc3 className="h-3.5 w-3.5" />
            <span>Stump both guessers</span>
          </span>
        </div>
      )}

      {!isThirdWheel && myGuesserState?.solved && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="board-tray px-3.5 py-2 flex items-center justify-between gap-2.5 border-vg-mint/60 bg-vg-mint-bg shrink-0"
        >
          <div className="flex items-center gap-2">
            <span className="h-6 w-6 rounded-full bg-[#147555] text-[#FAF7F0] flex items-center justify-center shrink-0">
              <Check className="h-3.5 w-3.5 stroke-[3]" />
            </span>
            <span className="font-display text-xs sm:text-sm font-black text-vg-mint">
              Solved on clue {myGuesserState.solvedAtClueCount ?? state.clues.length}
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
          <div className="board-tray px-3.5 py-2 flex items-center justify-between gap-2.5 border-vg-accent/50 bg-vg-accent/10 shrink-0">
            <span className="font-display text-xs sm:text-sm font-black text-vg-accent">
              {myGuesserState.passed
                ? "You passed this round"
                : "No guesses remaining"}
            </span>
            <span className="text-xs font-medium text-vg-ink-muted">
              Waiting for {otherGuesserName}…
            </span>
          </div>
        )}

      <div
        className={cn(
          "board-tray p-3 sm:p-3.5 flex flex-col gap-2.5 flex-1 min-h-0 transition-colors",
          guessMode && canGuess && "border-vg-accent/70",
        )}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-vg-line shrink-0">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {ROLES.map((role) => {
              const count =
                role === "ALL"
                  ? boardAgents.length
                  : boardAgents.filter((a) => a.role === role).length;
              if (role !== "ALL" && count === 0) return null;
              const active = selectedRole === role;
              return (
                <button
                  key={role}
                  type="button"
                  onClick={() => setSelectedRole(role)}
                  className={cn(
                    "px-2 py-1 text-[11px] font-semibold rounded-md border transition cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1",
                    active
                      ? "bg-vg-ink text-vg-canvas border-vg-ink"
                      : "text-vg-ink-soft hover:text-vg-ink bg-vg-canvas/70 border-vg-line",
                  )}
                >
                  <span>{role === "ALL" ? "All" : role}</span>
                  <span className="font-mono text-[10px] opacity-70 tabular-nums">
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {!isThirdWheel && (
              <>
                <span className="hidden sm:inline-flex items-center px-2 py-1 rounded-md bg-vg-well border border-vg-line text-[11px] font-mono font-bold tabular-nums text-vg-ink-soft">
                  {remainingCount} left
                </span>

                <button
                  type="button"
                  onClick={onClearEliminated}
                  disabled={eliminatedAgents.length === 0}
                  className="flex items-center gap-1 px-2.5 py-1 token-btn-surface text-[11px] font-bold transition disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
                  title="Reset board stamps"
                >
                  <RotateCcw className="h-3 w-3 text-vg-ink-muted" />
                  <span className="hidden sm:inline">Reset</span>
                </button>

                {canGuess && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setGuessMode((prev) => !prev);
                        setConfirmGuessId(null);
                      }}
                      className={cn(
                        "flex items-center gap-1 px-2.5 py-1 text-[11px] font-display font-black transition cursor-pointer",
                        guessMode
                          ? "token-btn-red"
                          : "rounded-lg border border-vg-accent/60 bg-vg-accent/12 text-vg-accent hover:bg-vg-accent hover:text-[#FAF7F0]",
                      )}
                    >
                      <Crosshair className="h-3 w-3" />
                      <span>
                        {guessMode
                          ? "Pick agent"
                          : `Guess (${myGuesserState?.guessesRemaining ?? 0})`}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={onPassRound}
                      className="flex items-center gap-1 px-2 py-1 token-btn-surface text-[11px] font-bold hover:border-vg-accent hover:text-vg-accent cursor-pointer"
                      title="Pass this round"
                    >
                      <Flag className="h-3 w-3" />
                      <span className="hidden sm:inline">Pass</span>
                    </button>
                  </>
                )}
              </>
            )}

            {isThirdWheel && (
              <span className="inline-flex items-center px-2 py-1 rounded-md bg-vg-well border border-vg-line text-[11px] font-mono font-bold tabular-nums text-vg-ink-soft">
                {boardAgents.length} agents
              </span>
            )}
          </div>
        </div>

        <AnimatePresence initial={false}>
          {canGuess && confirmAgent && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className="rounded-xl bg-vg-surface-alt border border-vg-accent/70 px-3 py-2 flex flex-wrap items-center justify-between gap-2 shrink-0"
            >
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-md overflow-hidden bg-vg-well border border-vg-line shrink-0">
                  <AgentPortrait
                    src={confirmAgent.iconPath}
                    alt={confirmAgent.name}
                    className="h-full w-full object-cover object-top"
                  />
                </div>
                <span className="text-xs font-display font-black text-vg-ink">
                  Lock guess: {confirmAgent.name}?{" "}
                  <span className="font-mono font-semibold text-vg-ink-muted text-[11px] tabular-nums">
                    ({myGuesserState?.guessesRemaining} left)
                  </span>
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setConfirmGuessId(null)}
                  className="px-2.5 py-1 token-btn-surface text-[11px] font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmGuess}
                  className="px-3 py-1 token-btn-red text-[11px] font-display font-black cursor-pointer"
                >
                  Confirm
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex-1 min-h-0 flex items-center justify-center overflow-y-auto">
          <div className={cn("grid gap-1.5 sm:gap-2 w-full mx-auto", gridClass)}>
            {visibleAgents.map((agent) => {
              const isEliminated =
                !isThirdWheel && eliminatedAgents.includes(agent.id);
              const isMiss = !isThirdWheel && myWrongGuesses.has(agent.id);
              const isSecret = isThirdWheel && state.secretAgent === agent.id;
              const isConfirming = confirmGuessId === agent.id;
              const guessTags = guessesByAgentForThirdWheel.get(agent.id) ?? [];

              return (
                <div key={agent.id} className="group relative">
                  <button
                    type="button"
                    disabled={isThirdWheel || isMiss}
                    onClick={() => handleTileClick(agent.id, isMiss)}
                    aria-pressed={isEliminated}
                    className={cn(
                      "w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vg-accent rounded-lg block",
                      !isThirdWheel && !isMiss
                        ? "cursor-pointer"
                        : "cursor-default",
                    )}
                    title={
                      isThirdWheel
                        ? `${agent.name} (${agent.role})`
                        : guessMode && canGuess
                          ? `Guess ${agent.name}`
                          : `${agent.name} — Click to ${isEliminated ? "restore" : "mark OUT"}`
                    }
                  >
                    <div
                      className={cn(
                        "tile-well p-[2px] rounded-lg transition-transform duration-150",
                        !isThirdWheel && !isMiss && "group-hover:-translate-y-0.5",
                      )}
                    >
                      <div
                        className={cn(
                          "relative overflow-hidden rounded-[6px] border flex flex-col bg-vg-card-frame",
                          isSecret
                            ? "border-[#E5A93C] ring-2 ring-[#E5A93C]"
                            : isConfirming
                              ? "border-vg-accent ring-2 ring-vg-accent"
                              : guessMode && canGuess && !isMiss
                                ? "border-vg-accent/60"
                                : "border-vg-card-border",
                        )}
                      >
                        <div
                          className={cn(
                            "relative w-full overflow-hidden bg-[#1D1E20]",
                            boardAgents.length > 15
                              ? "aspect-square"
                              : "aspect-[5/6]",
                          )}
                        >
                          <AgentPortrait
                            src={agent.iconPath}
                            alt={agent.name}
                            draggable={false}
                            className={cn(
                              "select-none object-cover object-top transition-all duration-150",
                              (isEliminated || isMiss) && "grayscale opacity-35",
                            )}
                          />

                          {isEliminated && !isMiss && (
                            <span className="absolute inset-0 bg-[#1D1E20]/30 flex items-center justify-center pointer-events-none">
                              <span className="animate-stamp-in px-1.5 py-0.5 border-2 border-[#E8454E] bg-vg-card-frame/95 text-[#E8454E] font-display text-[10px] font-black tracking-widest rounded-sm -rotate-12 shadow-sm">
                                OUT
                              </span>
                            </span>
                          )}

                          {isMiss && (
                            <span className="absolute inset-0 flex items-center justify-center pointer-events-none">
                              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 bg-vg-accent text-[#FAF7F0] font-display text-[10px] font-black tracking-wider rounded-sm -rotate-6 shadow-sm">
                                <X className="h-2.5 w-2.5 stroke-[3]" />
                                MISS
                              </span>
                            </span>
                          )}

                          {isSecret && (
                            <span className="absolute top-1 right-1 h-4 w-4 rounded-full bg-[#E5A93C] text-[#1D1E20] flex items-center justify-center shadow-sm">
                              <Lock className="h-2.5 w-2.5" />
                            </span>
                          )}

                          {isThirdWheel && guessTags.length > 0 && (
                            <div className="absolute bottom-0.5 left-0.5 right-0.5 flex flex-col gap-0.5">
                              {guessTags.map((tag, idx) => (
                                <span
                                  key={`${tag.name}-${idx}`}
                                  className={cn(
                                    "px-1 py-0.5 rounded text-[8px] font-display font-black truncate shadow-xs",
                                    tag.correct
                                      ? "bg-[#147555] text-[#FAF7F0]"
                                      : "bg-vg-accent text-[#FAF7F0]",
                                  )}
                                >
                                  {tag.name} · {tag.correct ? "OK" : "X"}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>

                        <div className="bg-vg-card-frame px-1 py-1 text-center shrink-0 border-t border-vg-card-border/70">
                          <p
                            className={cn(
                              "truncate font-body text-[10px] sm:text-[11px] font-bold text-vg-card-ink leading-none",
                              (isEliminated || isMiss) &&
                                "line-through opacity-60",
                            )}
                          >
                            {agent.name}
                          </p>
                        </div>
                      </div>
                    </div>
                  </button>

                  {canGuess && !isMiss && !guessMode && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setConfirmGuessId(agent.id);
                      }}
                      title={`Guess ${agent.name}`}
                      aria-label={`Guess ${agent.name}`}
                      className="opacity-0 group-hover:opacity-100 focus-visible:opacity-100 absolute top-1.5 right-1.5 h-6 w-6 rounded-md bg-vg-accent text-[#FAF7F0] flex items-center justify-center shadow-sm transition cursor-pointer"
                    >
                      <Crosshair className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
