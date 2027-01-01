"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  Copy,
  Crosshair,
  Flame,
  Loader2,
  RotateCcw,
  Search,
} from "lucide-react";
import { toast } from "sonner";
import {
  askCasefileQuestionAction,
  getDailyCasefileAction,
  submitCasefileGuessAction,
} from "@/actions/soloDaily";
import { AGENTS, getAgentById, type Role } from "@/lib/data";
import type { CasefilePublicView } from "@/lib/solo/types";
import { AgentPortrait } from "@/components/AgentPortrait";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { CountdownText } from "./CountdownText";
import { SoloRankBadge } from "./SoloRankBadge";

const ROLE_FILTERS: (Role | "ALL")[] = [
  "ALL",
  "Duelist",
  "Initiator",
  "Controller",
  "Sentinel",
];

function capitalize(word: string): string {
  if (!word) return word;
  return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
}

interface DailyCasefileClientProps {
  initialData?: CasefilePublicView;
  initialError?: string;
}

export function DailyCasefileClient({
  initialData,
  initialError,
}: DailyCasefileClientProps = {}) {
  const hasInitialState = initialData !== undefined || initialError !== undefined;
  const [view, setView] = useState<CasefilePublicView | null>(
    initialData ?? null,
  );
  const [isLoading, setIsLoading] = useState(!hasInitialState);
  const [error, setError] = useState<string | null>(initialError ?? null);

  const [eliminated, setEliminated] = useState<Set<string>>(new Set());
  const [selectedRole, setSelectedRole] = useState<Role | "ALL">("ALL");
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [questionSearch, setQuestionSearch] = useState("");

  const [pendingQuestionId, setPendingQuestionId] = useState<string | null>(null);
  const [isGuessMode, setIsGuessMode] = useState(false);
  const [confirmGuessAgentId, setConfirmGuessAgentId] = useState<string | null>(null);
  const [isSubmittingGuess, setIsSubmittingGuess] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);

  const loadCasefile = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    const res = await getDailyCasefileAction();
    if (!res.success || !res.data) {
      setError(res.error || "Could not load Daily Casefile.");
      setIsLoading(false);
      return;
    }
    setView(res.data);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    if (hasInitialState) return;
    void loadCasefile();
  }, [hasInitialState, loadCasefile]);

  useEffect(() => {
    if (!view?.dateKey) return;
    try {
      const raw = window.sessionStorage.getItem(`vg-casefile-out-${view.dateKey}`);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setEliminated(
            new Set(
              parsed.filter((item): item is string => typeof item === "string"),
            ),
          );
        }
      }
    } catch {
    }
  }, [view?.dateKey]);

  const persistEliminated = useCallback(
    (next: Set<string>) => {
      if (!view) return;
      try {
        window.sessionStorage.setItem(
          `vg-casefile-out-${view.dateKey}`,
          JSON.stringify(Array.from(next)),
        );
      } catch {
      }
    },
    [view],
  );

  const toggleEliminated = (agentId: string) => {
    setEliminated((prev) => {
      const next = new Set(prev);
      if (next.has(agentId)) {
        next.delete(agentId);
      } else {
        next.add(agentId);
      }
      persistEliminated(next);
      return next;
    });
  };

  const resetEliminated = () => {
    const empty = new Set<string>();
    setEliminated(empty);
    persistEliminated(empty);
  };

  const handleAskQuestion = async (questionId: string) => {
    if (!view || pendingQuestionId || view.status !== "IN_PROGRESS") return;
    setPendingQuestionId(questionId);
    const res = await askCasefileQuestionAction(questionId);
    setPendingQuestionId(null);
    if (!res.success || !res.data) {
      toast.error(res.error || "Could not ask that question.");
      return;
    }
    setView(res.data);
  };

  const handleAgentClick = (agentId: string) => {
    if (!view) return;
    if (view.status === "IN_PROGRESS" && isGuessMode) {
      setConfirmGuessAgentId(agentId);
      return;
    }
    toggleEliminated(agentId);
  };

  const handleConfirmGuess = async () => {
    if (!confirmGuessAgentId || isSubmittingGuess) return;
    setIsSubmittingGuess(true);
    const res = await submitCasefileGuessAction(confirmGuessAgentId);
    setIsSubmittingGuess(false);
    if (!res.success || !res.data) {
      toast.error(res.error || "Could not submit your guess.");
      return;
    }
    setView(res.data);
    setConfirmGuessAgentId(null);
    setIsGuessMode(false);
  };

  const handleCopyResult = async () => {
    if (!view?.shareText) return;
    try {
      await navigator.clipboard.writeText(view.shareText);
      setCopiedShare(true);
      toast.success("Result copied to clipboard");
      window.setTimeout(() => setCopiedShare(false), 2000);
    } catch {
      toast.error("Could not copy result to clipboard.");
    }
  };

  const askedMap = useMemo(() => {
    const map = new Map<string, "YES" | "NO">();
    if (!view) return map;
    for (const entry of view.asked) {
      map.set(entry.questionId, entry.answer);
    }
    return map;
  }, [view]);

  const categories = useMemo(() => {
    if (!view) return ["ALL"];
    const unique = new Set<string>();
    for (const q of view.deck) {
      unique.add(q.category);
    }
    return ["ALL", ...Array.from(unique)];
  }, [view]);

  const filteredAgents = useMemo(() => {
    if (selectedRole === "ALL") return AGENTS;
    return AGENTS.filter((agent) => agent.role === selectedRole);
  }, [selectedRole]);

  const filteredDeck = useMemo(() => {
    if (!view) return [];
    const needle = questionSearch.trim().toLowerCase();
    return view.deck.filter((q) => {
      if (selectedCategory !== "ALL" && q.category !== selectedCategory) {
        return false;
      }
      if (!needle) return true;
      return (
        q.label.toLowerCase().includes(needle) ||
        q.description.toLowerCase().includes(needle)
      );
    });
  }, [view, selectedCategory, questionSearch]);

  if (isLoading) {
    return (
      <div className="w-full max-w-6xl mx-auto flex flex-col gap-4">
        <div className="h-12 w-full rounded-xl bg-vg-surface border border-vg-line animate-pulse" />
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_350px] gap-4">
          <div className="h-[520px] rounded-2xl bg-vg-surface border border-vg-line animate-pulse" />
          <div className="h-[520px] rounded-2xl bg-vg-surface border border-vg-line animate-pulse" />
        </div>
      </div>
    );
  }

  if (error || !view) {
    return (
      <div className="w-full max-w-xl mx-auto py-8">
        <div className="board-tray p-6 flex flex-col items-center text-center gap-3">
          <h1 className="font-display text-xl font-black text-vg-ink">
            Could not open Casefile
          </h1>
          <p className="text-sm text-vg-ink-muted">
            {error || "Please try again in a moment."}
          </p>
          <div className="flex items-center gap-2">
            <Link
              href="/lobby?mode=solo"
              className="token-btn-surface px-4 py-2 text-xs font-display font-bold"
            >
              Back to Solo
            </Link>
            <button
              type="button"
              onClick={() => void loadCasefile()}
              className="token-btn-red px-4 py-2 text-xs font-display font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Retry</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const isFinished = view.status !== "IN_PROGRESS";
  const secretAgent = view.secretAgentId ? getAgentById(view.secretAgentId) : undefined;
  const wrongGuessId = !isFinished
    ? null
    : view.status === "LOST"
      ? view.guesses[0] ?? null
      : null;
  const confirmAgent = confirmGuessAgentId
    ? getAgentById(confirmGuessAgentId)
    : undefined;
  const remainingCount = AGENTS.length - eliminated.size;
  const outOfQuestions = view.questionsUsed >= view.maxQuestions;

  return (
    <div className="w-full max-w-6xl mx-auto flex flex-col gap-4 pb-6 select-none">
      <div className="board-tray px-3.5 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0 flex-wrap">
          <Link
            href="/lobby?mode=solo"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-vg-line bg-vg-surface-alt hover:bg-vg-canvas text-xs font-display font-bold text-vg-ink transition shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vg-accent"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Solo</span>
          </Link>

          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="font-display text-lg sm:text-xl font-black tracking-tight text-vg-ink">
              Casefile
            </h1>
            <span className="px-1.5 py-0.5 rounded bg-vg-mint-bg text-vg-mint border border-vg-mint/35 font-mono text-[10px] font-black uppercase tracking-wider">
              Daily
            </span>
            <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-vg-well border border-vg-line text-vg-ink-muted tabular-nums">
              #{view.puzzleNumber}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap text-xs">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-vg-well border border-vg-line font-mono font-bold text-vg-ink-soft tabular-nums">
            Clues {view.questionsUsed}/{view.maxQuestions}
          </span>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-vg-well border border-vg-line font-mono font-bold text-vg-ink-soft tabular-nums">
            Guess {view.guessesUsed}/{view.maxGuesses}
          </span>
          <span
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-vg-surface-alt border border-vg-line font-mono font-bold text-vg-ink tabular-nums"
            title="Current streak"
          >
            <Flame className="h-3.5 w-3.5 text-vg-accent" />
            <span>{view.streak.currentStreak}</span>
          </span>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-vg-surface-alt border border-vg-line text-vg-ink-muted font-semibold">
            <Clock className="h-3.5 w-3.5 text-vg-brass" />
            <CountdownText targetIso={view.nextResetAt} className="text-vg-ink font-bold" />
          </span>
        </div>
      </div>

      {isFinished && (
        <section className="board-tray p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            {secretAgent && (
              <div className="relative h-20 w-16 rounded-xl overflow-hidden border-2 border-vg-mint bg-[#1D1E20] shrink-0 shadow-[0_3px_0_var(--vg-card-edge)]">
                <AgentPortrait
                  src={secretAgent.iconPath}
                  alt={secretAgent.name}
                  sizes="80px"
                  className="object-cover object-top"
                />
              </div>
            )}

            <div className="flex flex-col gap-1 min-w-0">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h2
                  className={cn(
                    "font-display text-xl sm:text-2xl font-black tracking-tight",
                    view.status === "WON" ? "text-vg-mint" : "text-vg-accent",
                  )}
                >
                  {view.status === "WON" ? "Case Solved" : "Case Cold"}
                </h2>
                <SoloRankBadge tier={view.rankTier} />
              </div>

              <p className="text-sm text-vg-ink-soft">
                The secret agent was{" "}
                <strong className="font-display font-black text-vg-ink">
                  {secretAgent?.name ?? view.secretAgentId}
                </strong>
                {secretAgent ? ` (${secretAgent.role} · ${secretAgent.origin})` : ""}.
              </p>

              <div className="flex items-center gap-4 flex-wrap text-xs text-vg-ink-muted pt-0.5">
                <span>
                  Score{" "}
                  <strong className="font-mono font-bold text-vg-ink tabular-nums">
                    {view.score}
                  </strong>
                </span>
                <span>
                  Streak{" "}
                  <strong className="font-mono font-bold text-vg-ink tabular-nums">
                    {view.streak.currentStreak}
                  </strong>
                </span>
                <span>
                  Best{" "}
                  <strong className="font-mono font-bold text-vg-ink tabular-nums">
                    {view.streak.bestStreak}
                  </strong>
                </span>
                <span>
                  Win rate{" "}
                  <strong className="font-mono font-bold text-vg-ink tabular-nums">
                    {view.streak.winRate}%
                  </strong>
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
            {view.shareText && (
              <button
                type="button"
                onClick={() => void handleCopyResult()}
                className="h-10 px-4 token-btn-red text-xs font-display font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
              >
                {copiedShare ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                <span>{copiedShare ? "Copied" : "Copy result"}</span>
              </button>
            )}

            <Link
              href="/daily/imposter"
              className="h-10 px-4 token-btn-surface text-xs font-display font-bold inline-flex items-center gap-1.5 hover:bg-vg-surface"
            >
              <span>Play Imposter</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </section>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_350px] gap-4 items-start">
        <section className="board-tray p-3.5 sm:p-5 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-baseline gap-2.5">
              <h2 className="font-display text-base font-black tracking-tight text-vg-ink">
                Suspect Board
              </h2>
              <span className="text-xs font-mono font-bold text-vg-ink-soft bg-vg-surface-alt border border-vg-line px-2 py-0.5 rounded-md tabular-nums">
                {remainingCount} left
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={resetEliminated}
                disabled={eliminated.size === 0}
                className="flex items-center gap-1.5 px-3 py-1.5 token-btn-surface hover:bg-vg-canvas text-xs font-semibold transition disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5 text-vg-ink-muted" />
                <span>Reset stamps</span>
              </button>

              {!isFinished && (
                <button
                  type="button"
                  onClick={() => setIsGuessMode((prev) => !prev)}
                  aria-pressed={isGuessMode}
                  className={cn(
                    "flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-display font-extrabold transition cursor-pointer",
                    isGuessMode
                      ? "rounded-lg border border-vg-line-strong bg-vg-ink text-vg-canvas"
                      : "token-btn-red hover:bg-vg-accent-hover",
                  )}
                >
                  <Crosshair className="h-3.5 w-3.5" />
                  <span>{isGuessMode ? "Cancel guess" : "Final Guess"}</span>
                </button>
              )}
            </div>
          </div>

          {!isFinished && isGuessMode && (
            <div className="px-3.5 py-2.5 rounded-xl bg-vg-accent text-[#FAF7F0] flex items-center justify-between gap-2 text-xs font-display font-bold">
              <span>Pick the secret agent to lock in your only guess</span>
              <button
                type="button"
                onClick={() => setIsGuessMode(false)}
                className="px-2.5 py-1 rounded-md bg-black/20 hover:bg-black/30 transition cursor-pointer shrink-0"
              >
                Cancel
              </button>
            </div>
          )}

          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {ROLE_FILTERS.map((role) => {
              const count =
                role === "ALL"
                  ? AGENTS.length
                  : AGENTS.filter((a) => a.role === role).length;
              const active = selectedRole === role;
              return (
                <button
                  key={role}
                  type="button"
                  onClick={() => setSelectedRole(role)}
                  className={cn(
                    "px-3 py-1.5 text-xs font-semibold rounded-lg border transition cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5",
                    active
                      ? "bg-vg-ink text-vg-canvas border-vg-ink"
                      : "text-vg-ink-soft hover:text-vg-ink bg-vg-canvas/70 hover:bg-vg-surface-alt border-vg-line",
                  )}
                >
                  <span>{role === "ALL" ? "All" : role}</span>
                  <span
                    className={cn(
                      "text-[11px] font-mono tabular-nums",
                      active ? "opacity-75" : "text-vg-ink-muted",
                    )}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-3 min-[420px]:grid-cols-4 sm:grid-cols-5 md:grid-cols-6 gap-2">
            {filteredAgents.map((agent) => {
              const isOut = eliminated.has(agent.id);
              const isRevealedSecret = isFinished && view.secretAgentId === agent.id;
              const isWrongPick = isFinished && wrongGuessId === agent.id;

              return (
                <button
                  key={agent.id}
                  type="button"
                  onClick={() => handleAgentClick(agent.id)}
                  aria-pressed={!isGuessMode ? isOut : undefined}
                  className={cn(
                    "group guess-tile-stage cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vg-accent rounded-lg",
                    isGuessMode && !isFinished && "hover:ring-2 hover:ring-vg-accent",
                  )}
                  title={
                    isGuessMode && !isFinished
                      ? `Guess ${agent.name}`
                      : `${agent.name} (${agent.role}, ${agent.origin}) — Click to ${isOut ? "restore" : "eliminate"}`
                  }
                >
                  <div
                    className={cn(
                      "relative aspect-[4/5] tile-well p-[2px]",
                      isRevealedSecret && "ring-2 ring-vg-mint",
                      isWrongPick && "ring-2 ring-vg-accent",
                    )}
                  >
                    <div
                      className={cn(
                        "guess-tile-face relative h-full w-full overflow-hidden rounded-[6px] border flex flex-col bg-vg-card-frame",
                        isOut && !isRevealedSecret && !isWrongPick
                          ? "guess-tile-down border-vg-card-border/50"
                          : isRevealedSecret
                            ? "border-vg-mint"
                            : isWrongPick
                              ? "border-vg-accent"
                              : "border-vg-card-border",
                      )}
                    >
                      <div className="relative flex-1 w-full overflow-hidden bg-[#1D1E20]">
                        <AgentPortrait
                          src={agent.iconPath}
                          alt={agent.name}
                          draggable={false}
                          className={cn(
                            "select-none object-cover object-top transition-all duration-200",
                            isOut && !isRevealedSecret && !isWrongPick && "grayscale opacity-35",
                          )}
                        />
                        {isOut && !isRevealedSecret && !isWrongPick && (
                          <div className="absolute inset-0 bg-[#1D1E20]/35 flex items-center justify-center pointer-events-none">
                            <span className="animate-stamp-in px-2 py-0.5 border-2 border-[#E8454E] bg-vg-card-frame/95 text-[#E8454E] font-display text-[11px] font-black tracking-widest uppercase rounded-sm shadow-sm">
                              OUT
                            </span>
                          </div>
                        )}
                        {isRevealedSecret && (
                          <div className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-[#147555] text-[#FAF7F0] font-display text-[9px] font-black uppercase tracking-wide">
                            Target
                          </div>
                        )}
                        {isWrongPick && (
                          <div className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-[#E8454E] text-[#FAF7F0] font-display text-[9px] font-black uppercase tracking-wide">
                            Guess
                          </div>
                        )}
                      </div>
                      <div className="bg-vg-card-frame px-1 py-1 text-center shrink-0 border-t border-vg-card-border/70">
                        <p
                          className={cn(
                            "truncate font-body text-[11px] font-bold text-vg-card-ink leading-none",
                            isOut && !isRevealedSecret && !isWrongPick && "line-through opacity-60",
                          )}
                        >
                          {agent.name}
                        </p>
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <aside className="flex flex-col gap-4">
          <div className="board-tray bg-notepad p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-vg-line">
              <h2 className="font-display text-base font-black tracking-tight text-vg-ink">
                Clue Log
              </h2>
              <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-vg-well border border-vg-line text-vg-ink-soft tabular-nums">
                {view.questionsUsed}/{view.maxQuestions}
              </span>
            </div>

            <div className="space-y-2">
              {Array.from({ length: view.maxQuestions }).map((_, index) => {
                const entry = view.asked[index];
                if (!entry) {
                  return (
                    <div
                      key={`slot-${index}`}
                      className="rounded-lg border border-dashed border-vg-line-strong/60 bg-vg-well/60 px-3 py-2.5 text-xs font-medium text-vg-ink-muted"
                    >
                      Clue slot {index + 1}
                    </div>
                  );
                }

                return (
                  <div
                    key={entry.questionId}
                    className="rounded-lg border border-vg-line bg-vg-surface px-3 py-2.5 flex items-center justify-between gap-2"
                  >
                    <span className="text-xs font-semibold text-vg-ink leading-snug">
                      {entry.label}
                    </span>
                    <span
                      className={cn(
                        "shrink-0 px-2 py-0.5 rounded font-mono text-[10px] font-black uppercase tracking-wide",
                        entry.answer === "YES"
                          ? "bg-[#147555] text-[#FAF7F0]"
                          : "bg-[#E8454E] text-[#FAF7F0]",
                      )}
                    >
                      {entry.answer}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {!isFinished && (
            <div className="board-tray p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-base font-black tracking-tight text-vg-ink">
                  Question Deck
                </h2>
                <span className="font-mono text-xs font-bold text-vg-ink-muted tabular-nums">
                  {view.deck.length} cards
                </span>
              </div>

              {outOfQuestions ? (
                <div className="rounded-xl border border-vg-accent/40 bg-vg-accent/10 p-3.5 flex flex-col gap-2.5">
                  <p className="text-xs font-medium text-vg-ink leading-relaxed">
                    All 4 clues used — pick the secret agent on the board to submit your final guess.
                  </p>
                  <button
                    type="button"
                    onClick={() => setIsGuessMode(true)}
                    className="w-full h-10 token-btn-red text-xs font-display font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Crosshair className="h-3.5 w-3.5" />
                    <span>Lock in final guess</span>
                  </button>
                </div>
              ) : (
                <>
                  <div className="relative">
                    <Search className="h-3.5 w-3.5 text-vg-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={questionSearch}
                      onChange={(e) => setQuestionSearch(e.target.value)}
                      placeholder="Filter clues..."
                      className="w-full h-9 pl-8 pr-3 rounded-lg bg-vg-canvas border border-vg-line focus:border-vg-accent text-xs font-medium text-vg-ink placeholder:text-vg-ink-muted outline-none"
                    />
                  </div>

                  <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                    {categories.map((category) => {
                      const active = selectedCategory === category;
                      return (
                        <button
                          key={category}
                          type="button"
                          onClick={() => setSelectedCategory(category)}
                          className={cn(
                            "px-2.5 py-1 rounded-md text-[11px] font-semibold border transition cursor-pointer whitespace-nowrap shrink-0",
                            active
                              ? "bg-vg-ink text-vg-canvas border-vg-ink"
                              : "bg-vg-canvas/70 text-vg-ink-muted hover:text-vg-ink border-vg-line",
                          )}
                        >
                          {category === "ALL" ? "All" : capitalize(category)}
                        </button>
                      );
                    })}
                  </div>

                  <div className="max-h-[420px] overflow-y-auto space-y-2 pr-0.5">
                    {filteredDeck.length === 0 ? (
                      <p className="py-6 text-center text-xs text-vg-ink-muted">
                        No clues match your filter.
                      </p>
                    ) : (
                      filteredDeck.map((q) => {
                        const answer = askedMap.get(q.id);
                        const isAsked = Boolean(answer);
                        const isPending = pendingQuestionId === q.id;
                        const disabled = isAsked || Boolean(pendingQuestionId);

                        return (
                          <button
                            key={q.id}
                            type="button"
                            disabled={disabled}
                            onClick={() => void handleAskQuestion(q.id)}
                            className={cn(
                              "w-full text-left rounded-xl border px-3 py-2.5 transition flex items-start justify-between gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vg-accent",
                              isAsked
                                ? "bg-vg-well/70 border-vg-line opacity-75 cursor-not-allowed"
                                : "bg-vg-surface-alt/55 hover:bg-vg-surface-alt border-vg-line hover:border-vg-line-strong cursor-pointer",
                            )}
                          >
                            <div className="min-w-0 flex flex-col gap-0.5">
                              <span className="text-xs font-display font-bold text-vg-ink leading-snug">
                                {q.label}
                              </span>
                              <span className="text-[11px] text-vg-ink-muted line-clamp-1">
                                {q.description}
                              </span>
                            </div>

                            <div className="shrink-0 pt-0.5">
                              {isPending ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin text-vg-accent" />
                              ) : answer ? (
                                <span
                                  className={cn(
                                    "px-1.5 py-0.5 rounded font-mono text-[10px] font-black uppercase",
                                    answer === "YES"
                                      ? "bg-[#147555] text-[#FAF7F0]"
                                      : "bg-[#E8454E] text-[#FAF7F0]",
                                  )}
                                >
                                  {answer}
                                </span>
                              ) : null}
                            </div>
                          </button>
                        );
                      })
                    )}
                  </div>
                </>
              )}
            </div>
          )}
        </aside>
      </div>

      <Dialog
        open={Boolean(confirmGuessAgentId)}
        onOpenChange={(open) => {
          if (!open && !isSubmittingGuess) {
            setConfirmGuessAgentId(null);
          }
        }}
      >
        <DialogContent className="board-tray text-vg-ink sm:max-w-sm w-[calc(100vw-2rem)] p-6 shadow-2xl">
          <DialogTitle className="font-display text-lg font-black tracking-tight text-vg-ink">
            Lock in {confirmAgent?.name ?? "agent"}?
          </DialogTitle>

          <div className="mt-4 flex items-center gap-3.5">
            {confirmAgent && (
              <div className="relative h-16 w-14 rounded-lg overflow-hidden border border-vg-card-border bg-[#1D1E20] shrink-0">
                <AgentPortrait
                  src={confirmAgent.iconPath}
                  alt={confirmAgent.name}
                  sizes="64px"
                  className="object-cover object-top"
                />
              </div>
            )}
            <p className="text-sm text-vg-ink-soft leading-relaxed">
              You only get 1 guess for today&apos;s Casefile. This will finish your daily run.
            </p>
          </div>

          <div className="mt-5 flex items-center gap-2.5">
            <button
              type="button"
              disabled={isSubmittingGuess}
              onClick={() => setConfirmGuessAgentId(null)}
              className="flex-1 h-10 token-btn-surface text-xs font-display font-bold cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={isSubmittingGuess}
              onClick={() => void handleConfirmGuess()}
              className="flex-1 h-10 token-btn-red text-xs font-display font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {isSubmittingGuess ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Crosshair className="h-3.5 w-3.5" />
              )}
              <span>Confirm Guess</span>
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
