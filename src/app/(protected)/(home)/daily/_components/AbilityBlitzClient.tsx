"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  Copy,
  Flame,
  Heart,
  Loader2,
  RotateCcw,
  Sparkles,
  Trophy,
} from "lucide-react";
import { toast } from "sonner";
import {
  getAbilityBlitzAction,
  startNewAbilityBlitzAction,
  submitAbilityBlitzPickAction,
} from "@/actions/soloEndless";
import { getAgentById } from "@/lib/data";
import { getEndlessComboMultiplier } from "@/lib/solo/combo";
import type { AbilityBlitzPublicView } from "@/lib/solo/types";
import { AgentPortrait } from "@/components/AgentPortrait";
import { cn } from "@/lib/utils";

const DIFFICULTY_STYLES: Record<"easy" | "medium" | "hard", string> = {
  easy: "bg-vg-mint-bg text-vg-mint border border-vg-mint/35",
  medium: "bg-vg-brass/18 text-vg-brass border border-vg-brass/40",
  hard: "bg-vg-accent/15 text-vg-accent border border-vg-accent/40",
};

const DIFFICULTY_LABELS: Record<"easy" | "medium" | "hard", string> = {
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
};

const SLOT_LABELS: Record<"C" | "Q" | "E" | "X", string> = {
  C: "Basic · C",
  Q: "Basic · Q",
  E: "Signature · E",
  X: "Ultimate · X",
};

interface AbilityBlitzClientProps {
  initialData?: AbilityBlitzPublicView;
  initialError?: string;
}

export function AbilityBlitzClient({
  initialData,
  initialError,
}: AbilityBlitzClientProps = {}) {
  const hasInitialState = initialData !== undefined || initialError !== undefined;
  const [view, setView] = useState<AbilityBlitzPublicView | null>(
    initialData ?? null,
  );
  const [isLoading, setIsLoading] = useState(!hasInitialState);
  const [error, setError] = useState<string | null>(initialError ?? null);
  const [pendingAgentId, setPendingAgentId] = useState<string | null>(null);
  const [isRestarting, setIsRestarting] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const [iconFailed, setIconFailed] = useState(false);

  const loadRun = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    const res = await getAbilityBlitzAction();
    if (!res.success || !res.data) {
      setError(res.error || "Could not load Ability Blitz.");
      setIsLoading(false);
      return;
    }
    setView(res.data);
    setIconFailed(false);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    if (hasInitialState) return;
    void loadRun();
  }, [hasInitialState, loadRun]);

  useEffect(() => {
    setIconFailed(false);
  }, [view?.iconPath]);

  const handlePick = async (agentId: string) => {
    if (!view || pendingAgentId || isRestarting || view.status !== "IN_PROGRESS") {
      return;
    }
    setPendingAgentId(agentId);
    const res = await submitAbilityBlitzPickAction(agentId);
    setPendingAgentId(null);

    if (!res.success || !res.data) {
      toast.error(res.error || "Could not submit your pick.");
      return;
    }
    setView(res.data);

    if (!res.correct) {
      toast.error("Wrong agent — 1 heart lost");
    } else if (res.data.lastCleared?.heartRestored) {
      toast.success("10-round milestone! +1 heart restored");
    }
  };

  const handlePlayAgain = async () => {
    if (isRestarting) return;
    setIsRestarting(true);
    const res = await startNewAbilityBlitzAction();
    setIsRestarting(false);
    if (!res.success || !res.data) {
      toast.error(res.error || "Could not start a new run.");
      return;
    }
    setView(res.data);
    setIconFailed(false);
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

  if (isLoading) {
    return (
      <div className="w-full max-w-4xl mx-auto flex flex-col gap-3.5">
        <div className="h-12 w-full rounded-xl bg-vg-surface border border-vg-line animate-pulse" />
        <div className="board-tray p-4 sm:p-6 flex flex-col items-center gap-4">
          <div className="h-28 w-28 rounded-2xl bg-vg-well border border-vg-line animate-pulse" />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3.5 w-full">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="aspect-square sm:aspect-[4/5] rounded-xl bg-vg-well border border-vg-line animate-pulse"
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error || !view) {
    return (
      <div className="w-full max-w-xl mx-auto py-8">
        <div className="board-tray p-6 flex flex-col items-center text-center gap-3">
          <h1 className="font-display text-xl font-black text-vg-ink">
            Could not open Ability Blitz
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
              onClick={() => void loadRun()}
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

  const isFinished = view.status === "FINISHED";
  const comboMult = getEndlessComboMultiplier(view.combo);
  const lastClearedAgent = view.lastCleared
    ? getAgentById(view.lastCleared.agentId)
    : undefined;
  const failedAgent = view.failedRound
    ? getAgentById(view.failedRound.agentId)
    : undefined;
  const usesSixOptions = view.options.length > 4;

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col gap-3.5 pb-6 select-none">
      <div className="board-tray px-3.5 sm:px-4 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-wrap">
          <Link
            href="/lobby?mode=solo"
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-vg-line bg-vg-surface-alt hover:bg-vg-canvas text-xs font-display font-bold text-vg-ink transition shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vg-accent"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Solo</span>
          </Link>

          <div className="flex items-center gap-1.5">
            <h1 className="font-display text-base sm:text-lg font-black tracking-tight text-vg-ink">
              Ability Blitz
            </h1>
            <span className="px-1.5 py-0.5 rounded bg-vg-brass/18 text-vg-brass border border-vg-brass/40 font-mono text-[9px] font-black uppercase tracking-wider">
              Endless
            </span>
          </div>

          <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-md bg-vg-well border border-vg-line text-vg-ink-soft tabular-nums">
            Round {view.currentRound + 1}
          </span>

          {view.combo >= 2 && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-vg-brass text-[#1D1E20] font-mono text-[11px] font-black tabular-nums">
              <Flame className="h-3 w-3" />
              <span>{comboMult}x</span>
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {!isFinished && (
            <span
              className={cn(
                "px-2 py-0.5 rounded-full text-[11px] font-display font-extrabold",
                DIFFICULTY_STYLES[view.difficulty],
              )}
            >
              {DIFFICULTY_LABELS[view.difficulty]}
            </span>
          )}

          <div
            className="inline-flex items-center gap-1"
            aria-label={`${view.heartsRemaining} of ${view.maxHearts} hearts remaining`}
          >
            {Array.from({ length: view.maxHearts }).map((_, idx) => {
              const alive = idx < view.heartsRemaining;
              return (
                <Heart
                  key={idx}
                  className={cn(
                    "h-4 w-4 transition",
                    alive
                      ? "text-vg-accent fill-vg-accent"
                      : "text-vg-ink-muted/35",
                  )}
                />
              );
            })}
          </div>

          <span className="font-mono text-[11px] font-black px-2 py-0.5 rounded-md bg-vg-well border border-vg-line text-vg-ink tabular-nums">
            {view.score} pts
          </span>

          <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-md bg-vg-surface-alt border border-vg-line text-vg-ink-muted tabular-nums">
            PB {view.personalBest.bestRounds}r
          </span>
        </div>
      </div>

      {isFinished ? (
        <section className="board-tray p-4 sm:p-6 flex flex-col gap-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-col gap-1.5 min-w-0">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h2 className="font-display text-2xl sm:text-3xl font-black tracking-tight text-vg-accent">
                  Run Ended
                </h2>
                {view.isNewBest && (
                  <span className="px-2.5 py-0.5 rounded-full bg-[#E5A93C] text-[#1D1E20] text-[11px] font-display font-extrabold">
                    New Best
                  </span>
                )}
              </div>

              <div className="flex items-center gap-4 flex-wrap text-xs sm:text-sm text-vg-ink-muted">
                <span>
                  Cleared{" "}
                  <strong className="font-mono font-bold text-vg-ink tabular-nums">
                    {view.roundsCleared}
                  </strong>
                </span>
                <span>
                  Score{" "}
                  <strong className="font-mono font-bold text-vg-ink tabular-nums">
                    {view.score}
                  </strong>
                </span>
                <span>
                  Best combo{" "}
                  <strong className="font-mono font-bold text-vg-ink tabular-nums">
                    {view.bestCombo}x
                  </strong>
                </span>
                <span>
                  PB{" "}
                  <strong className="font-mono font-bold text-vg-ink tabular-nums">
                    {view.personalBest.bestScore} pts
                  </strong>
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap shrink-0">
              <button
                type="button"
                disabled={isRestarting}
                onClick={() => void handlePlayAgain()}
                className="h-10 px-4 token-btn-red text-xs font-display font-extrabold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                {isRestarting ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <RotateCcw className="h-3.5 w-3.5" />
                )}
                <span>Play Again</span>
              </button>

              {view.shareText && (
                <button
                  type="button"
                  onClick={() => void handleCopyResult()}
                  className="h-10 px-3.5 token-btn-surface text-xs font-display font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedShare ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  <span>{copiedShare ? "Copied" : "Copy"}</span>
                </button>
              )}

              <Link
                href="/leaderboard?tab=endless&mode=ability-blitz"
                className="h-10 px-3.5 token-btn-surface text-xs font-display font-bold inline-flex items-center gap-1.5"
              >
                <Trophy className="h-3.5 w-3.5 text-vg-brass" />
                <span>Ranks</span>
              </Link>
            </div>
          </div>

          {view.failedRound && (
            <div className="pt-4 border-t border-vg-line flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="relative h-20 w-20 rounded-xl overflow-hidden bg-[#1D1E20] border border-vg-line shrink-0">
                <AgentPortrait
                  src={failedAgent?.iconPath ?? `/agents/icon/${view.failedRound.agentId}.webp`}
                  alt={failedAgent?.name ?? view.failedRound.agentId}
                  sizes="80px"
                  className="object-cover object-top"
                />
              </div>

              <div className="flex flex-col gap-1 min-w-0">
                <p className="text-xs font-semibold text-vg-ink-muted">
                  Final round (R{view.failedRound.roundIndex + 1})
                </p>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-display text-lg font-black text-vg-ink">
                    {view.failedRound.abilityName}
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-vg-brass/20 border border-vg-brass/50 text-vg-brass font-mono text-[11px] font-bold">
                    {SLOT_LABELS[view.failedRound.slot]}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-vg-ink-soft">
                  Owned by{" "}
                  <strong className="font-display font-black text-vg-ink">
                    {failedAgent?.name ?? view.failedRound.agentId}
                  </strong>
                  {" · "}
                  {view.failedRound.shortHint}
                </p>
              </div>
            </div>
          )}
        </section>
      ) : (
        <section className="board-tray p-3.5 sm:p-5 flex flex-col gap-4">
          <div className="flex flex-col items-center text-center gap-3 pt-1">
            <div className="relative flex flex-col items-center justify-center h-28 w-28 sm:h-32 sm:w-32 rounded-2xl bg-[#1D1E20] border-2 border-vg-line-strong shadow-[0_6px_0_var(--vg-edge)] p-4">
              {iconFailed ? (
                <div className="flex flex-col items-center justify-center gap-1.5 text-vg-brass">
                  <Sparkles className="h-9 w-9" />
                  <span className="font-mono text-[10px] font-bold text-[#C8CFD8]">
                    {view.slot ?? "Icon"}
                  </span>
                </div>
              ) : (
                <img
                  src={view.iconPath}
                  alt="Ability icon"
                  loading="eager"
                  fetchPriority="high"
                  draggable={false}
                  className="h-full w-full object-contain select-none"
                  onError={() => setIconFailed(true)}
                />
              )}

              <span className="absolute -bottom-2.5 px-2 py-0.5 rounded-md bg-vg-brass text-[#1D1E20] font-mono text-[10px] font-black shadow-sm">
                {view.slot ? `Slot ${view.slot}` : "Slot ?"}
              </span>
            </div>

            <div className="flex flex-col gap-1 max-w-md pt-2">
              <h2 className="font-display text-lg sm:text-xl font-black tracking-tight text-vg-ink">
                {view.abilityName ?? "Whose ability is this?"}
              </h2>
              <p className="text-xs sm:text-sm text-vg-ink-soft">
                {view.shortHint
                  ? view.shortHint
                  : view.slot
                    ? `Match the ${SLOT_LABELS[view.slot]} icon to its agent.`
                    : "Icon only — pick the matching agent."}
              </p>
            </div>
          </div>

          {view.lastCleared && (
            <div className="rounded-xl border border-vg-mint/40 bg-vg-mint-bg px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-vg-ink">
              <span className="inline-flex items-center gap-2 min-w-0">
                <Check className="h-4 w-4 text-vg-mint shrink-0" />
                <span className="truncate">
                  R{view.lastCleared.roundIndex + 1}:{" "}
                  <strong className="font-display font-black">
                    {view.lastCleared.abilityName}
                  </strong>{" "}
                  ({view.lastCleared.slot}) belongs to{" "}
                  {lastClearedAgent?.name ?? view.lastCleared.agentId}
                </span>
              </span>
              <span className="inline-flex items-center gap-1.5 shrink-0 font-mono text-[11px] font-black">
                <span className="text-vg-mint">+{view.lastCleared.pointsEarned}</span>
                {view.lastCleared.heartRestored && (
                  <span className="px-1.5 py-0.5 rounded bg-vg-brass text-[#1D1E20] text-[10px]">
                    +1 heart
                  </span>
                )}
              </span>
            </div>
          )}

          <div
            className={cn(
              "grid gap-2.5 sm:gap-3.5",
              usesSixOptions
                ? "grid-cols-2 sm:grid-cols-3"
                : "grid-cols-2 sm:grid-cols-4",
            )}
          >
            {view.options.map((agentId) => {
              const agent = getAgentById(agentId);
              const isWrong = view.wrongPicks.includes(agentId);
              const isPending = pendingAgentId === agentId;
              const disabled = isWrong || Boolean(pendingAgentId);

              return (
                <button
                  key={`${view.currentRound}-${agentId}`}
                  type="button"
                  disabled={disabled}
                  onClick={() => void handlePick(agentId)}
                  className={cn(
                    "card-standee group relative overflow-hidden flex flex-col text-left transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vg-accent",
                    isWrong
                      ? "opacity-75 cursor-not-allowed"
                      : Boolean(pendingAgentId)
                        ? "cursor-wait"
                        : "cursor-pointer hover:-translate-y-0.5 active:translate-y-0.5",
                  )}
                >
                  <div className="relative aspect-square sm:aspect-[4/5] w-full bg-[#1D1E20] overflow-hidden">
                    <AgentPortrait
                      src={agent?.iconPath ?? `/agents/icon/${agentId}.webp`}
                      alt={agent?.name ?? agentId}
                      sizes={usesSixOptions ? "(max-width: 640px) 45vw, 260px" : "(max-width: 640px) 45vw, 220px"}
                      className={cn(
                        "object-cover object-top transition-all duration-200",
                        isWrong ? "grayscale opacity-35" : "group-hover:scale-105",
                      )}
                    />
                    {isWrong && (
                      <div className="absolute inset-0 bg-[#1D1E20]/35 flex items-center justify-center">
                        <span className="animate-stamp-in px-2.5 py-0.5 border-2 border-vg-accent bg-vg-surface/95 text-vg-accent font-display text-xs font-black tracking-widest uppercase rounded-sm">
                          WRONG
                        </span>
                      </div>
                    )}
                    {isPending && (
                      <div className="absolute inset-0 bg-black/45 flex items-center justify-center">
                        <Loader2 className="h-6 w-6 animate-spin text-[#FAF7F0]" />
                      </div>
                    )}
                  </div>

                  <div className="px-2.5 py-2 border-t border-vg-card-border/70 flex flex-col gap-0.5">
                    <span className="font-display text-sm sm:text-base font-black tracking-tight text-vg-card-ink truncate">
                      {agent?.name ?? agentId}
                    </span>
                    <span className="text-[11px] font-medium text-vg-card-muted truncate">
                      {agent ? agent.role : "Agent"}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {view.roundsCleared > 0 && (
            <p className="text-[11px] font-mono font-bold text-vg-ink-muted text-center tabular-nums">
              +1 heart at R{Math.ceil((view.roundsCleared + 0.01) / 10) * 10}
            </p>
          )}
        </section>
      )}
    </div>
  );
}
