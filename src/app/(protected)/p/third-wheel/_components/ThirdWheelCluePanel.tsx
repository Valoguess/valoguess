"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Disc3, Search, Send } from "lucide-react";
import {
  AddThirdWheelClueInput,
  ThirdWheelClueAnswer,
  ThirdWheelGameDTO,
} from "@/types/thirdWheel";
import { ALL_QUESTIONS } from "@/lib/data";
import { cn } from "@/lib/utils";

interface ThirdWheelCluePanelProps {
  game: ThirdWheelGameDTO;
  onAddClue: (input: AddThirdWheelClueInput) => void;
}

function answerBadgeClass(answer: ThirdWheelClueAnswer): string {
  if (answer === "YES") {
    return "bg-[#147555] text-[#FAF7F0]";
  }
  if (answer === "NO") {
    return "bg-vg-accent text-[#FAF7F0]";
  }
  return "bg-[#E5A93C] text-[#1D1E20]";
}

function answerBorderClass(answer: ThirdWheelClueAnswer): string {
  if (answer === "YES") {
    return "border-l-[#147555]";
  }
  if (answer === "NO") {
    return "border-l-[#E8454E]";
  }
  return "border-l-[#E5A93C]";
}

export function ThirdWheelCluePanel({
  game,
  onAddClue,
}: ThirdWheelCluePanelProps) {
  const state = game.state;
  const { clueSource, cluesPerRound, maxCustomClues } = game.settings;

  const allowPreset = clueSource !== "CUSTOM_ONLY";
  const allowCustom = clueSource !== "PRESET_ONLY";

  const [tab, setTab] = useState<"PRESET" | "CUSTOM">(
    allowCustom ? "CUSTOM" : "PRESET",
  );
  const [search, setSearch] = useState("");
  const [selectedQuestionId, setSelectedQuestionId] = useState<string | null>(
    null,
  );
  const [customText, setCustomText] = useState("");
  const [customAnswer, setCustomAnswer] =
    useState<ThirdWheelClueAnswer>("HINT");

  const clues = state?.clues ?? [];
  const usedQuestionIds = useMemo(
    () =>
      new Set(
        clues
          .filter((c) => c.kind === "PRESET" && c.questionId)
          .map((c) => c.questionId as string),
      ),
    [clues],
  );

  const usedCustomCount = clues.filter((c) => c.kind === "CUSTOM").length;
  const customRemaining =
    clueSource === "HYBRID" && maxCustomClues !== -1
      ? Math.max(0, maxCustomClues - usedCustomCount)
      : null;
  const canDropCustom =
    allowCustom && (customRemaining === null || customRemaining > 0);

  const canDropMore =
    state?.myRole === "THIRD_WHEEL" &&
    state.roundPhase === "ACTIVE" &&
    clues.length < cluesPerRound;

  const filteredQuestions = useMemo(() => {
    const query = search.trim().toLowerCase();
    return ALL_QUESTIONS.filter((q) => {
      if (!query) return true;
      return q.label.toLowerCase().includes(query);
    }).slice(0, 30);
  }, [search]);

  if (!state) return null;

  const handleDropPreset = (questionId: string, answer: "YES" | "NO") => {
    if (!canDropMore || usedQuestionIds.has(questionId)) return;
    onAddClue({ kind: "PRESET", questionId, answer });
    setSelectedQuestionId(null);
  };

  const handleDropCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = customText.replace(/\s+/g, " ").trim();
    if (!cleaned || !canDropMore || !canDropCustom) return;
    onAddClue({ kind: "CUSTOM", text: cleaned, answer: customAnswer });
    setCustomText("");
  };

  return (
    <aside className="board-tray p-3.5 sm:p-4 flex flex-col gap-3 w-full h-full min-h-0 max-h-[420px] lg:max-h-none lg:overflow-hidden">
      {canDropMore && (
        <div
          className={cn(
            "shrink-0 flex flex-col gap-2 pb-2.5 border-b border-vg-line/60",
            tab === "PRESET" && "h-[54%] min-h-[260px] max-h-[400px]",
          )}
        >
          {allowPreset && allowCustom && (
            <div className="third-wheel-sub inline-flex p-0.5 rounded-lg gap-0.5 shrink-0">
              <button
                type="button"
                onClick={() => setTab("CUSTOM")}
                className={cn(
                  "flex-1 py-1.5 rounded text-xs font-display font-bold transition cursor-pointer",
                  tab === "CUSTOM"
                    ? "bg-vg-brass text-[#1D1E20]"
                    : "text-vg-ink-muted hover:text-vg-ink",
                )}
              >
                Custom{customRemaining !== null ? ` (${customRemaining})` : ""}
              </button>
              <button
                type="button"
                onClick={() => setTab("PRESET")}
                className={cn(
                  "flex-1 py-1.5 rounded text-xs font-display font-bold transition cursor-pointer",
                  tab === "PRESET"
                    ? "bg-vg-ink text-vg-canvas"
                    : "text-vg-ink-muted hover:text-vg-ink",
                )}
              >
                Presets
              </button>
            </div>
          )}

          <div
            className={cn(
              "flex flex-col",
              tab === "PRESET" && "flex-1 min-h-0",
            )}
          >
            {tab === "PRESET" && allowPreset && (
              <div className="flex-1 min-h-0 flex flex-col gap-1.5">
                <div className="relative shrink-0">
                  <Search className="h-3.5 w-3.5 text-vg-ink-muted absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search questions…"
                    className="third-wheel-sub w-full pl-8 pr-2.5 py-1.5 rounded-lg text-xs text-vg-ink placeholder:text-vg-ink-muted focus:outline-none focus:ring-1 focus:ring-vg-brass"
                  />
                </div>

                <div className="flex-1 min-h-0 flex flex-col gap-1 overflow-y-auto pr-0.5">
                  {filteredQuestions.map((q) => {
                    const isUsed = usedQuestionIds.has(q.id);
                    const isOpen = selectedQuestionId === q.id;
                    return (
                      <div
                        key={q.id}
                        ref={(el) => {
                          if (isOpen && el) {
                            el.scrollIntoView({ block: "nearest", behavior: "smooth" });
                          }
                        }}
                        className={cn(
                          "rounded-lg transition shrink-0",
                          isUsed
                            ? "third-wheel-sub opacity-45"
                            : isOpen
                              ? "border border-vg-brass bg-vg-brass/15"
                              : "third-wheel-sub hover:border-vg-line-strong",
                        )}
                      >
                        <button
                          type="button"
                          disabled={isUsed}
                          onClick={() =>
                            setSelectedQuestionId(isOpen ? null : q.id)
                          }
                          className={cn(
                            "w-full px-2.5 py-1.5 text-left flex items-center justify-between gap-2",
                            isUsed ? "cursor-not-allowed" : "cursor-pointer",
                          )}
                        >
                          <span className="text-[11px] font-medium text-vg-ink leading-snug">
                            {q.label}
                          </span>
                          {isUsed && (
                            <span className="text-[10px] text-vg-ink-muted shrink-0">
                              Used
                            </span>
                          )}
                        </button>

                        {isOpen && !isUsed && (
                          <div className="px-2 pb-2 pt-1 flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleDropPreset(q.id, "YES")}
                              className="flex-1 py-1 rounded bg-[#147555] text-[#FAF7F0] text-[11px] font-display font-bold hover:opacity-90 cursor-pointer"
                            >
                              Drop YES
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDropPreset(q.id, "NO")}
                              className="flex-1 py-1 rounded bg-vg-accent text-[#FAF7F0] text-[11px] font-display font-bold hover:opacity-90 cursor-pointer"
                            >
                              Drop NO
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {tab === "CUSTOM" && allowCustom && (
              <form
                onSubmit={handleDropCustom}
                className="flex flex-col gap-2.5 pt-1"
              >
                {!canDropCustom ? (
                  <div className="flex flex-col items-center gap-2 py-4">
                    <p className="text-xs text-vg-ink-muted text-center">
                      Custom clue limit reached.
                    </p>
                    {allowPreset && (
                      <button
                        type="button"
                        onClick={() => setTab("PRESET")}
                        className="px-3 py-1.5 rounded-lg third-wheel-sub text-xs font-display font-bold text-vg-ink cursor-pointer"
                      >
                        Use Presets
                      </button>
                    )}
                  </div>
                ) : (
                  <>
                    <div className="flex flex-col gap-1">
                      <textarea
                        value={customText}
                        onChange={(e) => setCustomText(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault();
                            handleDropCustom(e);
                          }
                        }}
                        rows={2}
                        maxLength={120}
                        placeholder="Write a hint or clue to stump them…"
                        className="third-wheel-sub w-full px-2.5 py-2 rounded-lg text-xs text-vg-ink placeholder:text-vg-ink-muted focus:outline-none focus:ring-1 focus:ring-vg-brass resize-none"
                      />
                      <span className="self-end font-mono text-[10px] text-vg-ink-muted tabular-nums">
                        {customText.length}/120
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <div className="third-wheel-sub inline-flex p-0.5 rounded-lg gap-0.5 flex-1">
                        {(["HINT", "YES", "NO"] as ThirdWheelClueAnswer[]).map(
                          (choice) => (
                            <button
                              key={choice}
                              type="button"
                              onClick={() => setCustomAnswer(choice)}
                              className={cn(
                                "flex-1 py-1 rounded text-[10px] font-display font-bold transition cursor-pointer",
                                customAnswer === choice
                                  ? answerBadgeClass(choice)
                                  : "text-vg-ink-muted hover:text-vg-ink",
                              )}
                            >
                              {choice}
                            </button>
                          ),
                        )}
                      </div>

                      <button
                        type="submit"
                        disabled={!customText.trim()}
                        className={cn(
                          "px-3 py-1.5 text-[11px] font-display font-bold inline-flex items-center gap-1 shrink-0",
                          customText.trim()
                            ? "token-btn-red cursor-pointer"
                            : "third-wheel-sub rounded-lg text-vg-ink-muted cursor-not-allowed",
                        )}
                      >
                        <Send className="h-3 w-3" />
                        <span>Send clue</span>
                      </button>
                    </div>
                  </>
                )}
              </form>
            )}
          </div>
        </div>
      )}

      <div className="flex items-center justify-between gap-2 pb-1 shrink-0">
        <h2 className="font-display text-sm font-black tracking-tight text-vg-ink">
          Clue Pad
        </h2>
        <span className="px-2 py-0.5 rounded-md bg-vg-brass/15 border border-vg-brass/45 font-mono text-[11px] font-bold tabular-nums text-vg-brass">
          {clues.length}/{cluesPerRound}
        </span>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto rounded-xl bg-notepad border border-vg-line p-2.5 flex flex-col gap-2">
        <AnimatePresence initial={false}>
          {clues.length === 0 ? (
            <div className="flex-1 min-h-[140px] flex flex-col items-center justify-center text-center px-4 py-6 gap-2.5">
              <div className="h-10 w-10 rounded-full bg-vg-brass/15 border border-vg-brass/45 flex items-center justify-center text-vg-brass">
                <Disc3 className="h-5 w-5" />
              </div>
              <div className="flex flex-col gap-0.5">
                <p className="font-display text-sm font-black text-vg-ink">
                  {state.myRole === "THIRD_WHEEL"
                    ? "Ready for clue #1"
                    : "Waiting for the first clue"}
                </p>
                <p className="text-xs text-vg-ink-muted max-w-[230px]">
                  {state.myRole === "THIRD_WHEEL"
                    ? "Write a custom hint or drop a preset above."
                    : "Cross off agents or take a bold guess anytime."}
                </p>
              </div>
            </div>
          ) : (
            clues.map((clue, idx) => (
              <motion.div
                key={clue.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, ease: [0.25, 1, 0.5, 1] }}
                className={cn(
                  "rounded-xl bg-vg-card-frame border border-vg-card-border border-l-4 flex items-start justify-between gap-2.5 px-3 py-2.5 shrink-0 shadow-sm",
                  answerBorderClass(clue.answer),
                )}
              >
                <span className="font-mono text-[10px] font-bold text-vg-card-muted tabular-nums mt-0.5 shrink-0">
                  #{idx + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-vg-card-ink leading-snug break-words">
                    {clue.text}
                  </p>
                  {clue.kind === "CUSTOM" && (
                    <span className="text-[10px] text-vg-card-muted">
                      Custom clue
                    </span>
                  )}
                </div>

                <span
                  className={cn(
                    "px-2 py-0.5 rounded text-[10px] font-display font-bold uppercase shrink-0",
                    answerBadgeClass(clue.answer),
                  )}
                >
                  {clue.answer}
                </span>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>

      {state.myRole === "THIRD_WHEEL" && clues.length >= cluesPerRound && (
        <p className="text-center text-xs text-vg-ink-muted pt-0.5 shrink-0">
          All clues sent — waiting for guessers.
        </p>
      )}

      <div className="rounded-xl bg-vg-well border border-vg-line px-3 py-2 flex flex-col gap-0.5 text-[11px] text-vg-ink-muted shrink-0">
        <span className="font-display font-extrabold text-vg-brass">
          {game.settings.scoringMode === "SPLIT" ? "Split scoring" : "Stump scoring"}
        </span>
        <span className="font-medium text-vg-ink-soft leading-snug">
          {game.settings.scoringMode === "SPLIT"
            ? "Third Wheel gets +2 if only 1 guesser solves"
            : "Third Wheel gets +2 if both miss · Guessers get +2 / +1"}
        </span>
      </div>
    </aside>
  );
}
