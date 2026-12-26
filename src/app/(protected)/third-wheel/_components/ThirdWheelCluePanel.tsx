"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Search, Send, Sparkles, Tag } from "lucide-react";
import {
  AddThirdWheelClueInput,
  ThirdWheelClueAnswer,
  ThirdWheelGameDTO,
} from "@/types/thirdWheel";
import { ALL_QUESTIONS, QuestionCategory } from "@/lib/data";
import { cn } from "@/lib/utils";

interface ThirdWheelCluePanelProps {
  game: ThirdWheelGameDTO;
  onAddClue: (input: AddThirdWheelClueInput) => void;
}

const CATEGORIES: { id: "all" | QuestionCategory; label: string }[] = [
  { id: "all", label: "All" },
  { id: "offense", label: "Offense" },
  { id: "defense", label: "Defense" },
  { id: "information", label: "Info" },
  { id: "mobility", label: "Mobility" },
  { id: "control", label: "Control" },
  { id: "support", label: "Support" },
  { id: "utility", label: "Utility" },
  { id: "unique", label: "Unique" },
];

function answerBadgeClass(answer: ThirdWheelClueAnswer): string {
  if (answer === "YES") {
    return "bg-[#147555] text-[#FAF7F0]";
  }
  if (answer === "NO") {
    return "bg-vg-accent text-[#FAF7F0]";
  }
  return "bg-[#E5A93C] text-[#1D1E20]";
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
    allowPreset ? "PRESET" : "CUSTOM",
  );
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<"all" | QuestionCategory>("all");
  const [selectedQuestionId, setSelectedQuestionId] = useState<string | null>(
    null,
  );
  const [presetAnswer, setPresetAnswer] = useState<"YES" | "NO">("YES");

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
      if (category !== "all" && q.category !== category) return false;
      if (!query) return true;
      return (
        q.label.toLowerCase().includes(query) ||
        (q.description ?? "").toLowerCase().includes(query)
      );
    }).slice(0, 40);
  }, [search, category]);

  if (!state) return null;

  const handleDropPreset = (questionId: string) => {
    if (!canDropMore || usedQuestionIds.has(questionId)) return;
    onAddClue({ kind: "PRESET", questionId, answer: presetAnswer });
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
    <aside className="board-tray p-3 sm:p-3.5 flex flex-col gap-2.5 w-full h-full min-h-0 lg:overflow-hidden">
      <div className="flex flex-col gap-1.5 border-b border-vg-line pb-2.5 shrink-0">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-sm font-black tracking-tight text-vg-ink">
            Clue feed
          </h2>
          <span className="font-mono text-xs font-bold tabular-nums text-vg-ink-muted">
            {clues.length}/{cluesPerRound}
          </span>
        </div>

        <div className="flex items-center gap-1">
          {Array.from({ length: cluesPerRound }).map((_, idx) => (
            <div
              key={idx}
              className={cn(
                "h-1.5 flex-1 rounded-full transition-colors duration-300",
                idx < clues.length ? "bg-[#E5A93C]" : "bg-vg-well",
              )}
            />
          ))}
        </div>

        {customRemaining !== null && state.myRole === "THIRD_WHEEL" && (
          <span className="text-[11px] font-medium text-vg-ink-muted">
            {customRemaining} custom clue{customRemaining === 1 ? "" : "s"} left
          </span>
        )}
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto flex flex-col gap-2 pr-0.5">
        <AnimatePresence initial={false}>
          {clues.length === 0 ? (
            <div className="tile-well rounded-xl border border-dashed border-vg-line-strong/60 px-3 py-5 text-center">
              <p className="text-xs font-semibold text-vg-ink-muted">
                Waiting for the first clue…
              </p>
              <p className="text-[11px] text-vg-ink-muted/80 mt-0.5">
                Guessers can lock in a guess anytime.
              </p>
            </div>
          ) : (
            clues.map((clue) => (
              <motion.div
                key={clue.id}
                initial={{ opacity: 0, x: 22, rotate: -2 }}
                animate={{ opacity: 1, x: 0, rotate: 0 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                className="card-standee px-2.5 py-2 flex items-start justify-between gap-2 shrink-0"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <span className="font-mono text-[10px] font-bold text-vg-card-muted tabular-nums">
                      #{clue.index + 1}
                    </span>
                    <span className="inline-flex items-center gap-0.5 px-1 py-0.5 rounded bg-vg-card-chip text-[9px] font-display font-black uppercase tracking-wide text-vg-card-muted">
                      {clue.kind === "CUSTOM" ? (
                        <Sparkles className="h-2.5 w-2.5 text-vg-brass" />
                      ) : (
                        <Tag className="h-2.5 w-2.5" />
                      )}
                      {clue.kind}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-vg-card-ink leading-snug break-words">
                    {clue.text}
                  </p>
                </div>

                <motion.span
                  initial={{ scale: 1.9, opacity: 0, rotate: -18 }}
                  animate={{ scale: 1, opacity: 1, rotate: -4 }}
                  transition={{
                    delay: 0.09,
                    duration: 0.2,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className={cn(
                    "px-2 py-1 rounded-md text-[10px] font-display font-black uppercase tracking-wider shrink-0",
                    answerBadgeClass(clue.answer),
                  )}
                >
                  {clue.answer}
                </motion.span>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>

      {canDropMore && (
        <div className="flex flex-col gap-2 pt-2.5 border-t border-vg-line shrink-0">
          {allowPreset && allowCustom && (
            <div className="inline-flex p-1 rounded-xl bg-vg-well border border-vg-line gap-1">
              <button
                type="button"
                onClick={() => setTab("PRESET")}
                className={cn(
                  "flex-1 py-1 rounded-lg text-xs font-display font-extrabold transition cursor-pointer",
                  tab === "PRESET"
                    ? "bg-vg-ink text-vg-canvas"
                    : "text-vg-ink-muted hover:text-vg-ink",
                )}
              >
                Presets
              </button>
              <button
                type="button"
                onClick={() => setTab("CUSTOM")}
                className={cn(
                  "flex-1 py-1 rounded-lg text-xs font-display font-extrabold transition cursor-pointer",
                  tab === "CUSTOM"
                    ? "bg-vg-brass text-[#1D1E20]"
                    : "text-vg-ink-muted hover:text-vg-ink",
                )}
              >
                Custom
                {customRemaining !== null ? ` (${customRemaining})` : ""}
              </button>
            </div>
          )}

          {tab === "PRESET" && allowPreset && (
            <div className="flex flex-col gap-1.5">
              <div className="relative">
                <Search className="h-3.5 w-3.5 text-vg-ink-muted absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search preset questions…"
                  className="w-full pl-8 pr-2.5 py-1.5 rounded-lg bg-vg-well border border-vg-line text-xs text-vg-ink placeholder:text-vg-ink-muted focus:outline-none focus:ring-2 focus:ring-vg-brass"
                />
              </div>

              <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={cn(
                      "px-2 py-0.5 rounded text-[10px] font-display font-bold whitespace-nowrap transition cursor-pointer",
                      category === cat.id
                        ? "bg-vg-ink text-vg-canvas"
                        : "bg-vg-well text-vg-ink-muted hover:text-vg-ink",
                    )}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-col gap-1 max-h-[185px] overflow-y-auto pr-0.5">
                {filteredQuestions.map((q) => {
                  const isUsed = usedQuestionIds.has(q.id);
                  const isOpen = selectedQuestionId === q.id;
                  return (
                    <div
                      key={q.id}
                      className={cn(
                        "rounded-lg border transition",
                        isUsed
                          ? "border-vg-line/60 bg-vg-well/40 opacity-55"
                          : isOpen
                            ? "border-vg-brass bg-vg-brass/10"
                            : "border-vg-line bg-vg-surface-alt/35 hover:border-vg-line-strong",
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
                        <span className="text-[11px] font-semibold text-vg-ink leading-snug">
                          {q.label}
                        </span>
                        {isUsed && (
                          <span className="text-[9px] font-display font-black uppercase text-vg-ink-muted shrink-0">
                            Used
                          </span>
                        )}
                      </button>

                      {isOpen && !isUsed && (
                        <div className="px-2 pb-2 pt-1 flex items-center gap-1.5 border-t border-vg-line/60">
                          <button
                            type="button"
                            onClick={() => setPresetAnswer("YES")}
                            className={cn(
                              "px-2.5 py-1 rounded text-[11px] font-display font-black transition cursor-pointer inline-flex items-center gap-1",
                              presetAnswer === "YES"
                                ? "bg-[#147555] text-[#FAF7F0]"
                                : "bg-vg-well text-vg-ink-muted hover:text-vg-ink",
                            )}
                          >
                            {presetAnswer === "YES" && (
                              <Check className="h-3 w-3" />
                            )}
                            YES
                          </button>
                          <button
                            type="button"
                            onClick={() => setPresetAnswer("NO")}
                            className={cn(
                              "px-2.5 py-1 rounded text-[11px] font-display font-black transition cursor-pointer inline-flex items-center gap-1",
                              presetAnswer === "NO"
                                ? "bg-vg-accent text-[#FAF7F0]"
                                : "bg-vg-well text-vg-ink-muted hover:text-vg-ink",
                            )}
                          >
                            {presetAnswer === "NO" && (
                              <Check className="h-3 w-3" />
                            )}
                            NO
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDropPreset(q.id)}
                            className="ml-auto px-3 py-1 token-btn-red text-[11px] font-display font-black inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Send className="h-3 w-3" />
                            <span>Drop</span>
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
            <form onSubmit={handleDropCustom} className="flex flex-col gap-2">
              {!canDropCustom ? (
                <div className="rounded-lg bg-vg-well border border-vg-line px-3 py-2.5 text-xs text-vg-ink-muted text-center">
                  Custom clue limit reached. Switch to Presets.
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
                      maxLength={120}
                      rows={2}
                      placeholder="Write a sly hint or custom question…"
                      className="w-full px-2.5 py-1.5 rounded-lg bg-vg-well border border-vg-line text-xs text-vg-ink placeholder:text-vg-ink-muted focus:outline-none focus:ring-2 focus:ring-vg-brass resize-none"
                    />
                    <span className="self-end font-mono text-[10px] text-vg-ink-muted tabular-nums">
                      {customText.length}/120
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <div className="inline-flex p-0.5 rounded-lg bg-vg-well border border-vg-line gap-0.5 flex-1">
                      {(["HINT", "YES", "NO"] as ThirdWheelClueAnswer[]).map(
                        (choice) => (
                          <button
                            key={choice}
                            type="button"
                            onClick={() => setCustomAnswer(choice)}
                            className={cn(
                              "flex-1 py-1 rounded text-[10px] font-display font-black transition cursor-pointer",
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
                        "px-3 py-1.5 text-[11px] font-display font-black inline-flex items-center gap-1 transition shrink-0",
                        customText.trim()
                          ? "token-btn-red cursor-pointer"
                          : "rounded-lg bg-vg-surface-alt border border-vg-line text-vg-ink-muted cursor-not-allowed",
                      )}
                    >
                      <Send className="h-3 w-3" />
                      <span>Drop</span>
                    </button>
                  </div>
                </>
              )}
            </form>
          )}
        </div>
      )}

      {state.myRole === "THIRD_WHEEL" && clues.length >= cluesPerRound && (
        <div className="rounded-lg bg-vg-well border border-vg-line px-3 py-2 text-center text-xs font-semibold text-vg-ink-muted shrink-0">
          All {cluesPerRound} clues dropped — waiting for guessers.
        </div>
      )}
    </aside>
  );
}
