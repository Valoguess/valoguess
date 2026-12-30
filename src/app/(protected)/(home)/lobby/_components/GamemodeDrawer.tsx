"use client";

import { Drawer, DrawerContent, DrawerTitle } from "@/components/ui/drawer";
import { SlidersHorizontal, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { GuessAgentDifficulty } from "@/types/game";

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

interface SegmentedOption<T extends string | number> {
  value: T;
  label: string;
}

function SegmentedRow<T extends string | number>({
  label,
  hint,
  options,
  value,
  disabled,
  onChange,
}: {
  label: string;
  hint?: string;
  options: SegmentedOption<T>[];
  value: T;
  disabled: boolean;
  onChange: (value: T) => void;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-vg-ink-soft">{label}</span>
        {hint && (
          <span className="text-[11px] text-vg-ink-muted truncate">{hint}</span>
        )}
      </div>
      <div className="inline-flex w-full p-1 rounded-xl bg-vg-well border border-vg-line gap-1">
        {options.map((opt) => {
          const active = value === opt.value;
          return (
            <button
              key={String(opt.value)}
              type="button"
              disabled={disabled}
              onClick={() => !disabled && onChange(opt.value)}
              className={cn(
                "flex-1 py-1.5 px-1.5 rounded-lg text-xs font-display font-bold transition whitespace-nowrap",
                disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer",
                active
                  ? "bg-vg-ink text-vg-canvas"
                  : "text-vg-ink-muted hover:text-vg-ink",
              )}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

const QUICK_PRESETS: {
  id: string;
  label: string;
  difficulty: GuessAgentDifficulty;
  timer: number;
  maxNos: number;
  maxGuesses: number;
  questionCount: number;
}[] = [
  {
    id: "casual",
    label: "Casual",
    difficulty: "EASY",
    timer: -1,
    maxNos: -1,
    maxGuesses: 3,
    questionCount: 25,
  },
  {
    id: "standard",
    label: "Standard",
    difficulty: "BALANCED",
    timer: 60,
    maxNos: 5,
    maxGuesses: 1,
    questionCount: 20,
  },
  {
    id: "sweaty",
    label: "Sweaty",
    difficulty: "HARD",
    timer: 30,
    maxNos: 3,
    maxGuesses: 1,
    questionCount: 15,
  },
];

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
  const applyPreset = (preset: (typeof QUICK_PRESETS)[number]) => {
    if (!isHost) return;
    setDifficulty(preset.difficulty);
    setTimer(preset.timer);
    setMaxNos(preset.maxNos);
    setMaxGuesses(preset.maxGuesses);
    setQuestionCount(preset.questionCount);
  };

  return (
    <Drawer open={isOpen} onOpenChange={onOpenChange} swipeDirection="left">
      <DrawerContent className="bg-vg-canvas border-r border-vg-line-strong text-vg-ink sm:max-w-md w-full sm:w-[420px] [--drawer-bleed-background:var(--vg-canvas)] flex flex-col h-full max-h-screen select-none">
        <DrawerTitle className="sr-only">Match Rules</DrawerTitle>
        <div className="h-1 w-full bg-vg-accent shrink-0" />

        <div className="px-5 py-4 border-b border-vg-line flex items-center justify-between shrink-0 bg-vg-canvas">
          <div className="flex items-center gap-2.5">
            <div className="tile-well h-9 w-9 border border-vg-line flex items-center justify-center text-vg-accent">
              <SlidersHorizontal className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-display text-base font-extrabold tracking-tight text-vg-ink">
                Match Rules
              </h2>
              <p className="text-xs text-vg-ink-muted font-body">
                {isHost
                  ? "Tune Guess the Agent settings"
                  : "Only the host can edit rules"}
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

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          <div className="flex flex-col gap-1.5">
            <SegmentedRow
              label="Question mode"
              options={[
                { value: "PRESET", label: "Preset deck" },
                { value: "FREEFORM", label: "Freeform" },
              ]}
              value={questionMode}
              disabled={!isHost}
              onChange={(mode) => setQuestionMode(mode)}
            />
            <p className="text-xs text-vg-ink-muted">
              {questionMode === "PRESET"
                ? "Built-in yes/no cards with turn timers."
                : "Ask anything on voice or party chat."}
            </p>
          </div>

          {questionMode === "PRESET" && (
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-vg-ink-soft">
                Quick presets
              </span>
              <div className="grid grid-cols-3 gap-2">
                {QUICK_PRESETS.map((preset) => {
                  const isActive =
                    difficulty === preset.difficulty &&
                    timer === preset.timer &&
                    maxNos === preset.maxNos &&
                    maxGuesses === preset.maxGuesses &&
                    questionCount === preset.questionCount;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      disabled={!isHost}
                      onClick={() => applyPreset(preset)}
                      className={cn(
                        "py-2 px-2 rounded-xl border text-xs font-display font-extrabold transition",
                        !isHost
                          ? "cursor-not-allowed opacity-60"
                          : "cursor-pointer",
                        isActive
                          ? "bg-vg-accent border-vg-accent text-[#FAF7F0]"
                          : "bg-vg-surface border-vg-line text-vg-ink-soft hover:border-vg-line-strong hover:text-vg-ink",
                      )}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="bg-vg-surface border border-vg-line rounded-xl p-4 space-y-4">
            {questionMode === "FREEFORM" ? (
              <>
                <SegmentedRow
                  label="Max No's"
                  hint="Before you must guess"
                  options={[
                    { value: 3, label: "3" },
                    { value: 5, label: "5" },
                    { value: 10, label: "10" },
                    { value: -1, label: "Unlimited" },
                  ]}
                  value={maxNos}
                  disabled={!isHost}
                  onChange={setMaxNos}
                />

                <SegmentedRow
                  label="Max guesses"
                  hint="Final guesses allowed"
                  options={[
                    { value: 1, label: "1" },
                    { value: 3, label: "3" },
                    { value: 5, label: "5" },
                    { value: -1, label: "Unlimited" },
                  ]}
                  value={maxGuesses}
                  disabled={!isHost}
                  onChange={setMaxGuesses}
                />
              </>
            ) : (
              <>
                <SegmentedRow
                  label="Difficulty"
                  hint={
                    difficulty === "HARD"
                      ? "Sweaty"
                      : difficulty === "EASY"
                        ? "Casual traits"
                        : "Balanced mix"
                  }
                  options={[
                    { value: "EASY", label: "Easy" },
                    { value: "BALANCED", label: "Balanced" },
                    { value: "HARD", label: "Hard" },
                  ]}
                  value={difficulty}
                  disabled={!isHost}
                  onChange={setDifficulty}
                />

                <SegmentedRow
                  label="Turn timer"
                  options={[
                    { value: 30, label: "30s" },
                    { value: 60, label: "60s" },
                    { value: 120, label: "120s" },
                    { value: -1, label: "Off" },
                  ]}
                  value={timer}
                  disabled={!isHost}
                  onChange={setTimer}
                />

                <SegmentedRow
                  label="Max No's"
                  options={[
                    { value: 3, label: "3" },
                    { value: 5, label: "5" },
                    { value: 10, label: "10" },
                    { value: -1, label: "Unlimited" },
                  ]}
                  value={maxNos}
                  disabled={!isHost}
                  onChange={setMaxNos}
                />

                <SegmentedRow
                  label="Max guesses"
                  options={[
                    { value: 1, label: "1" },
                    { value: 2, label: "2" },
                    { value: 3, label: "3" },
                    { value: -1, label: "Unlimited" },
                  ]}
                  value={maxGuesses}
                  disabled={!isHost}
                  onChange={setMaxGuesses}
                />

                <SegmentedRow
                  label="Deck size"
                  hint="Shared card pool"
                  options={[
                    { value: 10, label: "10" },
                    { value: 15, label: "15" },
                    { value: 20, label: "20" },
                    { value: 25, label: "25" },
                  ]}
                  value={questionCount}
                  disabled={!isHost}
                  onChange={setQuestionCount}
                />
              </>
            )}
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
