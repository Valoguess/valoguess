"use client";

import {
  Drawer,
  DrawerContent,
} from "@/components/ui/drawer";
import {
  Swords,
  Timer as TimerIcon,
  MessageSquare,
  Target,
  Compass,
  X,
  HelpCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { GuessAgentDifficulty } from "@/types/game";
import { SettingStepper } from "./SettingStepper";

interface GamemodeDrawerProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  isHost: boolean;
  questionMode: "PRESET" | "FREEFORM";
  setQuestionMode: (mode: "PRESET" | "FREEFORM") => void;
  difficulty: GuessAgentDifficulty;
  setDifficulty: (difficulty: GuessAgentDifficulty) => void;
  timer: number;
  setTimer: (val: number | ((prev: number) => number)) => void;
  maxNos: number;
  setMaxNos: (val: number | ((prev: number) => number)) => void;
  maxGuesses: number;
  setMaxGuesses: (val: number | ((prev: number) => number)) => void;
  questionCount: number;
  setQuestionCount: (val: number | ((prev: number) => number)) => void;
  showMoreOptions?: boolean;
  setShowMoreOptions?: (val: boolean) => void;
}

export function GamemodeDrawer({
  isOpen,
  onOpenChange,
  isHost,
  questionMode,
  setQuestionMode,
  difficulty,
  setDifficulty,
  timer,
  setTimer,
  maxNos,
  setMaxNos,
  maxGuesses,
  setMaxGuesses,
  questionCount,
  setQuestionCount,
}: GamemodeDrawerProps) {
  return (
    <Drawer open={isOpen} onOpenChange={onOpenChange} swipeDirection="left">
      <DrawerContent className="bg-vg-canvas border-r border-vg-line-strong text-vg-ink sm:max-w-md w-full sm:w-[440px] [--drawer-bleed-background:var(--vg-canvas)] flex flex-col h-full max-h-screen select-none">
        <div className="h-1 w-full bg-vg-accent shrink-0" />

        <div className="p-5 pb-3 border-b border-vg-line flex items-center justify-between shrink-0 bg-vg-canvas">
          <div className="flex items-center gap-2.5">
            <div className="tile-well h-9 w-9 border border-vg-line flex items-center justify-center text-vg-accent">
              <Swords className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-display text-base font-extrabold tracking-tight text-vg-ink">
                Game Rules
              </h2>
              <p className="text-xs text-vg-ink-muted font-body">
                {isHost ? "Configure your match settings" : "Only the host can edit rules"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="token-btn-surface p-1.5 transition hover:brightness-105 cursor-pointer"
            aria-label="Close rules drawer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-display font-bold uppercase tracking-wider text-vg-ink-soft">
                Question Mode
              </span>
              <span className="text-xs font-display font-extrabold uppercase text-vg-accent">
                {questionMode === "FREEFORM" ? "Freeform" : "Preset"}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => isHost && setQuestionMode("PRESET")}
                disabled={!isHost}
                className={cn(
                  "p-3 rounded-xl border text-left transition-all cursor-pointer",
                  questionMode === "PRESET"
                    ? "border-vg-accent bg-vg-surface shadow-sm ring-1 ring-vg-accent/40 text-vg-ink"
                    : "border-vg-line bg-vg-surface/60 text-vg-ink hover:border-vg-line-strong",
                  !isHost && "cursor-not-allowed opacity-60",
                )}
              >
                <div className="flex items-center gap-1.5 mb-1">
                  <HelpCircle
                    className={cn(
                      "h-4 w-4",
                      questionMode === "PRESET" ? "text-vg-accent" : "text-vg-ink-muted",
                    )}
                  />
                  <span className="font-display text-xs font-extrabold tracking-wider uppercase">
                    Preset
                  </span>
                </div>
                <p className="text-xs leading-relaxed font-body text-vg-ink-muted">
                  Built-in yes/no deck with turn timers.
                </p>
              </button>

              <button
                type="button"
                onClick={() => isHost && setQuestionMode("FREEFORM")}
                disabled={!isHost}
                className={cn(
                  "p-3 rounded-xl border text-left transition-all cursor-pointer",
                  questionMode === "FREEFORM"
                    ? "border-vg-mint bg-vg-surface shadow-sm ring-1 ring-vg-mint/40 text-vg-ink"
                    : "border-vg-line bg-vg-surface/60 text-vg-ink hover:border-vg-line-strong",
                  !isHost && "cursor-not-allowed opacity-60",
                )}
              >
                <div className="flex items-center gap-1.5 mb-1">
                  <MessageSquare
                    className={cn(
                      "h-4 w-4",
                      questionMode === "FREEFORM" ? "text-vg-mint" : "text-vg-ink-muted",
                    )}
                  />
                  <span className="font-display text-xs font-extrabold tracking-wider uppercase">
                    Freeform
                  </span>
                </div>
                <p className="text-xs leading-relaxed font-body text-vg-ink-muted">
                  Ask anything on Discord or party chat.
                </p>
              </button>
            </div>
          </div>

          <div className="space-y-3 pt-3 border-t border-vg-line">
            <span className="text-xs font-display font-extrabold uppercase tracking-wider text-vg-accent block">
              Match Limits
            </span>

            {questionMode === "FREEFORM" ? (
              <div className="space-y-3">
                <SettingStepper
                  icon={<MessageSquare className="h-4 w-4" />}
                  label="Max No's"
                  description="Negative answers allowed before guessing"
                  value={maxNos}
                  options={[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, -1]}
                  presets={[3, 5, 10, -1]}
                  disabled={!isHost}
                  unitLabel="NOS"
                  accent="violet"
                  onChange={setMaxNos}
                />

                <SettingStepper
                  icon={<Target className="h-4 w-4" />}
                  label="Max Guesses"
                  description="Final agent guesses allowed per match"
                  value={maxGuesses}
                  options={[1, 2, 3, 5, 10, -1]}
                  presets={[1, 3, 5, -1]}
                  disabled={!isHost}
                  unitLabel="GUESSES"
                  accent="red"
                  onChange={setMaxGuesses}
                />
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex flex-col bg-vg-surface border border-vg-line rounded-xl p-3.5 gap-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-display text-xs font-extrabold tracking-wider text-vg-ink uppercase">
                      Question Difficulty
                    </span>
                    <span className="text-[11px] font-semibold text-vg-ink-muted">
                      {difficulty === "HARD"
                        ? "Veteran / Sweaty"
                        : difficulty === "EASY"
                          ? "Casual traits"
                          : "Standard mix"}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { id: "EASY", label: "Easy" },
                        { id: "BALANCED", label: "Balanced" },
                        { id: "HARD", label: "Hard" },
                      ] as const
                    ).map((opt) => {
                      const active = difficulty === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={!isHost}
                          onClick={() => isHost && setDifficulty(opt.id)}
                          className={cn(
                            "py-2 px-2 rounded-lg text-xs font-bold border transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed",
                            active
                              ? opt.id === "HARD"
                                ? "bg-vg-accent border-vg-accent text-[#FAF7F0]"
                                : opt.id === "EASY"
                                  ? "bg-[#147555] border-[#147555] text-[#FAF7F0]"
                                  : "bg-vg-ink border-vg-ink text-vg-canvas"
                              : "bg-vg-canvas border-vg-line text-vg-ink-soft hover:border-vg-line-strong hover:text-vg-ink",
                          )}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <SettingStepper
                  icon={<TimerIcon className="h-4 w-4" />}
                  label="Round Timer"
                  description="Seconds allowed per question turn"
                  value={timer}
                  options={[30, 45, 60, 90, 120, 180, -1]}
                  presets={[30, 60, 120, -1]}
                  disabled={!isHost}
                  formatPreset={(v) => (v === -1 ? "∞" : `${v}s`)}
                  unitLabel="SECONDS"
                  accent="red"
                  onChange={setTimer}
                />

                <SettingStepper
                  icon={<MessageSquare className="h-4 w-4" />}
                  label="Max No's"
                  description="Negative answers allowed before guessing"
                  value={maxNos}
                  options={[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, -1]}
                  presets={[3, 5, 10, -1]}
                  disabled={!isHost}
                  unitLabel="NOS"
                  accent="violet"
                  onChange={setMaxNos}
                />

                <SettingStepper
                  icon={<Target className="h-4 w-4" />}
                  label="Max Guesses"
                  description="Final agent guesses allowed per match"
                  value={maxGuesses}
                  options={[1, 2, 3, 5, 10, -1]}
                  presets={[1, 3, 5, -1]}
                  disabled={!isHost}
                  unitLabel="GUESSES"
                  accent="red"
                  onChange={setMaxGuesses}
                />

                <SettingStepper
                  icon={<Compass className="h-4 w-4" />}
                  label="Question Deck Size"
                  description="Cards dealt into the shared pool"
                  value={questionCount}
                  options={[10, 15, 20, 25, 30]}
                  presets={[10, 15, 20, 25]}
                  disabled={!isHost}
                  unitLabel="CARDS"
                  accent="mint"
                  onChange={setQuestionCount}
                />
              </div>
            )}
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
