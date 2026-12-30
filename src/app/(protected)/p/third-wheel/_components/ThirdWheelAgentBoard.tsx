"use client";

import { useState } from "react";
import { Check, Crosshair, Flag, Lock, RotateCcw, X } from "lucide-react";
import { ThirdWheelGameDTO } from "@/types/thirdWheel";
import { AGENTS } from "@/consts/agents";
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
  const [isGuessing, setIsGuessing] = useState(false);
  const [confirmGuessId, setConfirmGuessId] = useState<string | null>(null);

  if (!state) return null;

  const isThirdWheel = state.myRole === "THIRD_WHEEL";
  const myGuesserState = myId ? state.guesserStates[myId] : undefined;
  const maxGuesses = game.settings.guessesPerRound;
  const remainingGuesses = myGuesserState?.guessesRemaining ?? 0;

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

  const myWrongGuesses = new Set(
    (myGuesserState?.guesses ?? [])
      .filter((g) => !g.correct && g.agentId)
      .map((g) => g.agentId as string),
  );

  const confirmAgent = confirmGuessId ? agentMap.get(confirmGuessId) : null;

  const guessesByAgentForThirdWheel = new Map<
    string,
    { name: string; correct: boolean }[]
  >();
  let totalGuessesMade = 0;
  if (isThirdWheel) {
    for (const [guesserId, gs] of Object.entries(state.guesserStates)) {
      const name =
        game.players.find((p) => p.id === guesserId)?.name ?? "Guesser";
      for (const entry of gs.guesses) {
        totalGuessesMade += 1;
        if (!entry.agentId) continue;
        const list = guessesByAgentForThirdWheel.get(entry.agentId) ?? [];
        list.push({ name, correct: entry.correct });
        guessesByAgentForThirdWheel.set(entry.agentId, list);
      }
    }
  }

  const gridClass =
    boardAgents.length >= 25
      ? "grid-cols-5 sm:grid-cols-6 xl:grid-cols-7"
      : boardAgents.length > 15
        ? "grid-cols-4 sm:grid-cols-5 xl:grid-cols-6"
        : "grid-cols-3 min-[420px]:grid-cols-5";

  const handleConfirmGuess = () => {
    if (!confirmGuessId) return;
    onSubmitGuess(confirmGuessId);
    setConfirmGuessId(null);
    setIsGuessing(false);
  };

  const handleCancelGuess = () => {
    setConfirmGuessId(null);
    setIsGuessing(false);
  };

  return (
    <div className="flex flex-col gap-2.5 min-w-0 min-h-0 h-full">
      {!isThirdWheel && myGuesserState?.solved && (
        <div className="flex items-center justify-between gap-2 px-3.5 py-2 rounded-xl border border-vg-mint/50 bg-vg-mint-bg shrink-0">
          <span className="inline-flex items-center gap-1.5 text-xs font-display font-bold text-vg-mint">
            <Check className="h-3.5 w-3.5 stroke-[3]" />
            Solved on clue{" "}
            {myGuesserState.solvedAtClueCount ?? state.clues.length}
          </span>
          <span className="text-xs text-vg-ink-muted">
            Waiting for {otherGuesserName}…
          </span>
        </div>
      )}

      {!isThirdWheel &&
        myGuesserState &&
        !myGuesserState.solved &&
        (myGuesserState.passed || myGuesserState.guessesRemaining <= 0) && (
          <div className="flex items-center justify-between gap-2 px-3.5 py-2 rounded-xl border border-vg-accent/40 bg-vg-accent/10 shrink-0">
            <span className="text-xs font-display font-bold text-vg-accent">
              {myGuesserState.passed ? "You passed" : "No guesses left"}
            </span>
            <span className="text-xs text-vg-ink-muted">
              Waiting for {otherGuesserName}…
            </span>
          </div>
        )}

      <div className="board-tray p-3 sm:p-4 flex flex-col gap-2.5 flex-1 min-h-0">
        {isThirdWheel ? (
          <div className="min-h-[40px] flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-vg-line/60 shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <h2 className="font-display text-sm font-black tracking-tight text-vg-ink">
                Agent Board
              </h2>
              <span className="px-2 py-0.5 rounded-md bg-vg-brass/15 border border-vg-brass/50 font-mono text-[10px] font-bold text-vg-brass tabular-nums shrink-0">
                {boardAgents.length} agents
              </span>
            </div>

            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-vg-well border border-vg-line text-[11px] font-semibold text-vg-ink-soft shrink-0">
              <Lock className="h-3 w-3 text-vg-brass" />
              <span>
                {totalGuessesMade > 0
                  ? `${totalGuessesMade} guess${totalGuessesMade === 1 ? "" : "es"} made`
                  : "Secret locked on board"}
              </span>
            </span>
          </div>
        ) : (
          <div
            className={cn(
              "min-h-[42px] flex flex-wrap items-center justify-between gap-2 shrink-0",
              canGuess && isGuessing
                ? "rounded-xl px-3 py-1.5 bg-vg-accent/12 border border-vg-accent/45"
                : "pb-2 border-b border-vg-line/60",
            )}
          >
            {canGuess && isGuessing ? (
              confirmAgent ? (
                <>
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="relative h-7 w-7 rounded overflow-hidden bg-black/25 border border-vg-accent shrink-0">
                      <AgentPortrait
                        src={confirmAgent.iconPath}
                        alt={confirmAgent.name}
                        className="object-cover object-top"
                      />
                    </div>
                    <span className="text-xs sm:text-sm font-display font-bold text-vg-ink truncate">
                      Guess {confirmAgent.name}?
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={handleCancelGuess}
                      className="px-2.5 py-1 token-btn-surface text-[11px] font-semibold cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleConfirmGuess}
                      className="px-3 py-1 token-btn-red text-[11px] font-display font-bold cursor-pointer"
                    >
                      Confirm
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <span className="text-xs font-semibold text-vg-ink inline-flex items-center gap-1.5 truncate">
                    <Crosshair className="h-3.5 w-3.5 text-vg-accent shrink-0" />
                    <span>Pick the secret agent below</span>
                  </span>
                  <button
                    type="button"
                    onClick={handleCancelGuess}
                    className="px-2.5 py-1 token-btn-surface text-[11px] font-semibold cursor-pointer shrink-0"
                  >
                    Cancel
                  </button>
                </>
              )
            ) : (
              <>
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="flex items-center gap-1">
                      {Array.from({ length: maxGuesses }).map((_, idx) => (
                        <span
                          key={idx}
                          className={cn(
                            "h-2 w-2 rounded-full",
                            idx < remainingGuesses
                              ? "bg-vg-mint"
                              : "bg-vg-line-strong",
                          )}
                        />
                      ))}
                    </span>
                    <span className="font-mono text-xs font-bold text-vg-ink tabular-nums">
                      {remainingGuesses}{" "}
                      {remainingGuesses === 1 ? "guess" : "guesses"} left
                    </span>
                  </div>
                  <span className="hidden sm:inline text-[11px] font-medium text-vg-ink-muted truncate">
                    Click tiles to cross out
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  {eliminatedAgents.length > 0 && (
                    <button
                      type="button"
                      onClick={onClearEliminated}
                      className="flex items-center gap-1 px-2.5 py-1 token-btn-surface text-[11px] font-semibold cursor-pointer"
                    >
                      <RotateCcw className="h-3 w-3 text-vg-ink-muted" />
                      <span>Reset</span>
                    </button>
                  )}
                  {canGuess && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setIsGuessing(true);
                          setConfirmGuessId(null);
                        }}
                        className="flex items-center gap-1.5 px-3 py-1 token-btn-red text-[11px] font-display font-bold cursor-pointer"
                      >
                        <Crosshair className="h-3 w-3" />
                        <span>Guess agent</span>
                      </button>
                      <button
                        type="button"
                        onClick={onPassRound}
                        className="flex items-center gap-1 px-2.5 py-1 token-btn-surface text-[11px] font-semibold hover:border-vg-accent hover:text-vg-accent cursor-pointer"
                      >
                        <Flag className="h-3 w-3" />
                        <span>Pass</span>
                      </button>
                    </>
                  )}
                </div>
              </>
            )}
          </div>
        )}

        <div className="tile-well p-2.5 sm:p-3 flex-1 min-h-0 flex items-center justify-center overflow-y-auto">
          <div className={cn("grid gap-2 sm:gap-2.5 w-full", gridClass)}>
            {boardAgents.map((agent) => {
              const isEliminated =
                !isThirdWheel && eliminatedAgents.includes(agent.id);
              const isMiss = !isThirdWheel && myWrongGuesses.has(agent.id);
              const isSecret = isThirdWheel && state.secretAgent === agent.id;
              const isConfirming = confirmGuessId === agent.id;
              const guessTags = guessesByAgentForThirdWheel.get(agent.id) ?? [];

              return (
                <div
                  key={agent.id}
                  className={cn(
                    "group guess-tile-face relative overflow-hidden rounded-lg border bg-vg-card-frame transition",
                    isSecret
                      ? "border-[#E5A93C] ring-2 ring-[#E5A93C]"
                      : isConfirming
                        ? "border-vg-accent ring-2 ring-vg-accent"
                        : isEliminated || isMiss
                          ? "guess-tile-down border-vg-line"
                          : isGuessing && canGuess
                            ? "border-vg-card-border hover:border-vg-accent"
                            : "border-vg-card-border hover:border-vg-line-strong",
                  )}
                >
                  <button
                    type="button"
                    disabled={isThirdWheel || isMiss}
                    onClick={() => {
                      if (isThirdWheel || isMiss) return;
                      if (isGuessing && canGuess) {
                        setConfirmGuessId(agent.id);
                      } else {
                        onToggleEliminate(agent.id);
                      }
                    }}
                    aria-pressed={isGuessing ? isConfirming : isEliminated}
                    className={cn(
                      "relative aspect-square w-full overflow-hidden bg-black/25 block",
                      !isThirdWheel && !isMiss
                        ? "cursor-pointer"
                        : "cursor-default",
                    )}
                    aria-label={
                      isThirdWheel
                        ? agent.name
                        : isGuessing && canGuess
                          ? `Select ${agent.name} as guess`
                          : isEliminated
                            ? `Restore ${agent.name}`
                            : `Eliminate ${agent.name}`
                    }
                  >
                    <AgentPortrait
                      src={agent.iconPath}
                      alt={agent.name}
                      draggable={false}
                      className={cn(
                        "select-none object-cover object-top transition duration-150",
                        (isEliminated || isMiss) && "grayscale opacity-35",
                      )}
                    />

                    {isEliminated && !isMiss && (
                      <span className="absolute inset-0 bg-[#1D1E20]/30 flex items-center justify-center pointer-events-none">
                        <span className="animate-stamp-in px-1.5 py-0.5 border-2 border-[#E8454E] bg-vg-card-frame/95 text-[#E8454E] font-display text-[10px] font-black tracking-widest rounded-sm -rotate-12">
                          OUT
                        </span>
                      </span>
                    )}

                    {isMiss && (
                      <span className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 bg-vg-accent text-[#FAF7F0] font-display text-[10px] font-black rounded-sm -rotate-6">
                          <X className="h-2.5 w-2.5 stroke-[3]" />
                          MISS
                        </span>
                      </span>
                    )}

                    {isSecret && (
                      <span className="absolute top-1 right-1 inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-[#E5A93C] text-[#1D1E20] font-display text-[8px] font-black uppercase tracking-wide shadow-sm">
                        <Lock className="h-2 w-2" />
                        Secret
                      </span>
                    )}

                    {isThirdWheel && guessTags.length > 0 && (
                      <div className="absolute bottom-0.5 left-0.5 right-0.5 flex flex-col gap-0.5">
                        {guessTags.map((tag, idx) => (
                          <span
                            key={`${tag.name}-${idx}`}
                            className={cn(
                              "px-1 py-0.5 rounded text-[8px] font-display font-bold truncate",
                              tag.correct
                                ? "bg-[#147555] text-[#FAF7F0]"
                                : "bg-vg-accent text-[#FAF7F0]",
                            )}
                          >
                            {tag.name} · {tag.correct ? "Hit" : "Miss"}
                          </span>
                        ))}
                      </div>
                    )}
                  </button>

                  <div className="px-1.5 py-1 text-center border-t border-vg-card-border/60">
                    <span
                      className={cn(
                        "truncate block font-body text-[11px] sm:text-xs font-semibold text-vg-card-ink leading-none",
                        (isEliminated || isMiss) && "line-through opacity-55",
                      )}
                    >
                      {agent.name}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
