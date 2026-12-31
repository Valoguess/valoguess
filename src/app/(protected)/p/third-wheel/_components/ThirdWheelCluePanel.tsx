"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BellRing, Pencil, Search, Send } from "lucide-react";
import {
  AddThirdWheelClueInput,
  ThirdWheelClueAnswer,
  ThirdWheelGameDTO,
} from "@/types/thirdWheel";
import type { ThirdWheelClueRequest } from "@/store/thirdWheelStore";
import { ALL_QUESTIONS } from "@/lib/data";
import {
  THIRD_WHEEL_CLUE_IDEAS,
  THIRD_WHEEL_IDEA_CATEGORIES,
  ThirdWheelIdeaCategory,
} from "@/consts/thirdWheelIdeas";
import { cn } from "@/lib/utils";

interface ThirdWheelCluePanelProps {
  game: ThirdWheelGameDTO;
  myId?: string;
  clueRequest?: ThirdWheelClueRequest | null;
  onAddClue: (input: AddThirdWheelClueInput) => void;
  onRequestClue?: () => void;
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

function normalizeClueText(text: string): string {
  return text.replace(/\s+/g, " ").trim().toLowerCase();
}

export function ThirdWheelCluePanel({
  game,
  myId,
  clueRequest = null,
  onAddClue,
  onRequestClue,
}: ThirdWheelCluePanelProps) {
  const state = game.state;
  const { clueSource, cluesPerRound, maxCustomClues } = game.settings;

  const allowCustom = clueSource !== "PRESET_ONLY";
  const allowPreset = clueSource !== "CUSTOM_ONLY";

  const [tab, setTab] = useState<"CUSTOM" | "IDEAS">(
    allowCustom ? "CUSTOM" : "IDEAS",
  );
  const [search, setSearch] = useState("");
  const [ideaCategory, setIdeaCategory] = useState<
    "All" | ThirdWheelIdeaCategory
  >("All");
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [nudgeCooldownSec, setNudgeCooldownSec] = useState(0);
  const openIdeaRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (nudgeCooldownSec <= 0) return;
    const timer = window.setInterval(() => {
      setNudgeCooldownSec((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [nudgeCooldownSec]);

  useEffect(() => {
    if (!selectedItemId) return;
    openIdeaRef.current?.scrollIntoView({
      block: "nearest",
      behavior: "smooth",
    });
  }, [selectedItemId]);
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
  const usedClueTexts = useMemo(
    () => new Set(clues.map((c) => normalizeClueText(c.text))),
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

  const filteredIdeas = useMemo(() => {
    const query = search.trim().toLowerCase();
    return THIRD_WHEEL_CLUE_IDEAS.filter((idea) => {
      if (ideaCategory !== "All" && idea.category !== ideaCategory) {
        return false;
      }
      if (!query) return true;
      return idea.text.toLowerCase().includes(query);
    });
  }, [search, ideaCategory]);

  const filteredLegacyQuestions = useMemo(() => {
    const query = search.trim().toLowerCase();
    return ALL_QUESTIONS.filter((q) => {
      if (!query) return true;
      return q.label.toLowerCase().includes(query);
    }).slice(0, 30);
  }, [search]);

  if (!state) return null;

  const handleDropIdea = (text: string, answer: ThirdWheelClueAnswer) => {
    if (!canDropMore || !canDropCustom) return;
    if (usedClueTexts.has(normalizeClueText(text))) return;
    onAddClue({ kind: "CUSTOM", text, answer });
    setSelectedItemId(null);
  };

  const handleEditIdea = (text: string, defaultAnswer: ThirdWheelClueAnswer) => {
    setCustomText(text);
    setCustomAnswer(defaultAnswer);
    setSelectedItemId(null);
    setTab("CUSTOM");
  };

  const handleDropLegacyPreset = (questionId: string, answer: "YES" | "NO") => {
    if (!canDropMore || usedQuestionIds.has(questionId)) return;
    onAddClue({ kind: "PRESET", questionId, answer });
    setSelectedItemId(null);
  };

  const handleDropCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = customText.replace(/\s+/g, " ").trim();
    if (!cleaned || !canDropMore || !canDropCustom) return;
    onAddClue({ kind: "CUSTOM", text: cleaned, answer: customAnswer });
    setCustomText("");
  };

  const myGuesserState = myId ? state.guesserStates[myId] : undefined;
  const canRequestClue =
    Boolean(onRequestClue) &&
    state.myRole === "GUESSER" &&
    state.roundPhase === "ACTIVE" &&
    clues.length < cluesPerRound &&
    Boolean(myGuesserState) &&
    !myGuesserState!.solved &&
    !myGuesserState!.passed;

  const handleRequestClueClick = () => {
    if (!onRequestClue || nudgeCooldownSec > 0 || !canRequestClue) return;
    onRequestClue();
    setNudgeCooldownSec(15);
  };

  return (
    <aside className="board-tray p-3.5 sm:p-4 flex flex-col gap-3 w-full h-full min-h-0 max-h-[420px] lg:max-h-none lg:overflow-hidden">
      {canDropMore && clueRequest && (
        <div className="shrink-0 rounded-xl border border-vg-brass/55 bg-vg-brass/15 px-3 py-2 flex items-center gap-2 text-xs font-semibold text-vg-ink">
          <BellRing className="h-3.5 w-3.5 text-vg-brass shrink-0 animate-pulse" />
          <span className="truncate">
            <strong className="font-display font-black">
              {clueRequest.requesterName}
            </strong>{" "}
            requested a clue
          </span>
        </div>
      )}
      {canDropMore && (
        <div
          className={cn(
            "shrink-0 flex flex-col gap-2 pb-2.5 border-b border-vg-line/60",
            tab === "IDEAS" && "h-[54%] min-h-[260px] max-h-[400px]",
          )}
        >
          {allowCustom && allowPreset && (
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
                Write clue
                {customRemaining !== null ? ` (${customRemaining})` : ""}
              </button>
              <button
                type="button"
                onClick={() => setTab("IDEAS")}
                className={cn(
                  "flex-1 py-1.5 rounded text-xs font-display font-bold transition cursor-pointer",
                  tab === "IDEAS"
                    ? "bg-vg-ink text-vg-canvas"
                    : "text-vg-ink-muted hover:text-vg-ink",
                )}
              >
                Clue ideas
              </button>
            </div>
          )}

          <div
            className={cn("flex flex-col", tab === "IDEAS" && "flex-1 min-h-0")}
          >
            {tab === "IDEAS" && (
              <div className="flex-1 min-h-0 flex flex-col gap-1.5">
                <div className="relative shrink-0">
                  <Search className="h-3.5 w-3.5 text-vg-ink-muted absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder={
                      allowCustom ? "Search clue ideas…" : "Search questions…"
                    }
                    className="third-wheel-sub w-full pl-8 pr-2.5 py-1.5 rounded-lg text-xs text-vg-ink placeholder:text-vg-ink-muted focus:outline-none focus:ring-1 focus:ring-vg-brass"
                  />
                </div>

                {allowCustom && (
                  <div className="flex items-center gap-1 overflow-x-auto pb-0.5 shrink-0">
                    {THIRD_WHEEL_IDEA_CATEGORIES.map((category) => {
                      const active = ideaCategory === category;
                      return (
                        <button
                          key={category}
                          type="button"
                          onClick={() => setIdeaCategory(category)}
                          className={cn(
                            "px-2 py-0.5 rounded-md text-[10px] font-display font-bold transition cursor-pointer shrink-0 border",
                            active
                              ? "bg-vg-brass/20 border-vg-brass/50 text-vg-brass"
                              : "bg-vg-well border-vg-line text-vg-ink-muted hover:text-vg-ink",
                          )}
                        >
                          {category}
                        </button>
                      );
                    })}
                  </div>
                )}

                <div className="flex-1 min-h-0 flex flex-col gap-1 overflow-y-auto pr-0.5">
                  {allowCustom
                    ? filteredIdeas.map((idea) => {
                        const isUsed = usedClueTexts.has(
                          normalizeClueText(idea.text),
                        );
                        const isOpen = selectedItemId === idea.id;
                        return (
                          <div
                            key={idea.id}
                            ref={isOpen ? openIdeaRef : undefined}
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
                                setSelectedItemId(isOpen ? null : idea.id)
                              }
                              className={cn(
                                "w-full px-2.5 py-1.5 text-left flex items-center justify-between gap-2",
                                isUsed ? "cursor-not-allowed" : "cursor-pointer",
                              )}
                            >
                              <span className="text-[11px] font-medium text-vg-ink leading-snug">
                                {idea.text}
                              </span>
                              <span className="text-[9px] font-display font-bold uppercase tracking-wide text-vg-ink-muted shrink-0">
                                {isUsed ? "Used" : idea.category}
                              </span>
                            </button>

                            {isOpen && !isUsed && (
                              <div className="px-2 pb-2 pt-1 flex items-center gap-1">
                                <button
                                  type="button"
                                  disabled={!canDropCustom}
                                  onClick={() =>
                                    handleDropIdea(idea.text, "HINT")
                                  }
                                  className="flex-1 py-1 rounded bg-[#E5A93C] text-[#1D1E20] text-[10px] font-display font-bold hover:opacity-90 cursor-pointer disabled:opacity-50"
                                >
                                  Hint
                                </button>
                                <button
                                  type="button"
                                  disabled={!canDropCustom}
                                  onClick={() =>
                                    handleDropIdea(idea.text, "YES")
                                  }
                                  className="flex-1 py-1 rounded bg-[#147555] text-[#FAF7F0] text-[10px] font-display font-bold hover:opacity-90 cursor-pointer disabled:opacity-50"
                                >
                                  Yes
                                </button>
                                <button
                                  type="button"
                                  disabled={!canDropCustom}
                                  onClick={() =>
                                    handleDropIdea(idea.text, "NO")
                                  }
                                  className="flex-1 py-1 rounded bg-vg-accent text-[#FAF7F0] text-[10px] font-display font-bold hover:opacity-90 cursor-pointer disabled:opacity-50"
                                >
                                  No
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleEditIdea(
                                      idea.text,
                                      idea.defaultAnswer,
                                    )
                                  }
                                  className="px-2 py-1 rounded bg-vg-surface border border-vg-line text-vg-ink text-[10px] font-display font-bold inline-flex items-center gap-1 hover:border-vg-line-strong cursor-pointer"
                                  title="Edit before sending"
                                >
                                  <Pencil className="h-2.5 w-2.5" />
                                  <span>Edit</span>
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })
                    : filteredLegacyQuestions.map((q) => {
                        const isUsed = usedQuestionIds.has(q.id);
                        const isOpen = selectedItemId === q.id;
                        return (
                          <div
                            key={q.id}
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
                                setSelectedItemId(isOpen ? null : q.id)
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
                                  onClick={() =>
                                    handleDropLegacyPreset(q.id, "YES")
                                  }
                                  className="flex-1 py-1 rounded bg-[#147555] text-[#FAF7F0] text-[11px] font-display font-bold hover:opacity-90 cursor-pointer"
                                >
                                  Drop YES
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleDropLegacyPreset(q.id, "NO")
                                  }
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
          {Array.from({ length: cluesPerRound }).map((_, idx) => {
            const clue = clues[idx];
            if (!clue) {
              return (
                <div
                  key={`slot-${idx}`}
                  className="rounded-xl border border-dashed border-vg-line-strong/60 bg-vg-well/50 px-3 py-2.5 flex items-center gap-2.5 text-xs text-vg-ink-muted shrink-0"
                >
                  <span className="font-mono text-[10px] font-bold tabular-nums shrink-0 opacity-75">
                    #{idx + 1}
                  </span>
                  <span>
                    {state.myRole === "THIRD_WHEEL"
                      ? "Open clue slot"
                      : "Waiting for clue…"}
                  </span>
                </div>
              );
            }

            return (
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
            );
          })}
        </AnimatePresence>
      </div>

      {canRequestClue && (
        <button
          type="button"
          disabled={nudgeCooldownSec > 0}
          onClick={handleRequestClueClick}
          className="w-full h-9 token-btn-surface text-xs font-display font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0 disabled:opacity-55 disabled:cursor-not-allowed hover:bg-vg-surface"
        >
          <BellRing className="h-3.5 w-3.5 text-vg-brass shrink-0" />
          <span>
            {nudgeCooldownSec > 0
              ? `Clue requested · ${nudgeCooldownSec}s`
              : "Request clue"}
          </span>
        </button>
      )}

      {state.myRole === "THIRD_WHEEL" && clues.length >= cluesPerRound && (
        <p className="text-center text-xs text-vg-ink-muted pt-0.5 shrink-0">
          All clues sent — waiting for guessers.
        </p>
      )}
    </aside>
  );
}
