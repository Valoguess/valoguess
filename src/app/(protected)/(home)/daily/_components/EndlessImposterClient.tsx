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
  Trophy,
} from "lucide-react";
import { toast } from "sonner";
import {
  getEndlessImposterAction,
  startNewEndlessImposterAction,
  submitEndlessImposterPickAction,
} from "@/actions/soloEndless";
import { getAgentById } from "@/lib/data";
import { getEndlessComboMultiplier } from "@/lib/solo/combo";
import type { EndlessImposterPublicView } from "@/lib/solo/types";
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

interface EndlessImposterClientProps {
  initialData?: EndlessImposterPublicView;
  initialError?: string;
}

export function EndlessImposterClient({
  initialData,
  initialError,
}: EndlessImposterClientProps = {}) {
  const hasInitialState = initialData !== undefined || initialError !== undefined;
  const [view, setView] = useState<EndlessImposterPublicView | null>(
    initialData ?? null,
  );
  const [isLoading, setIsLoading] = useState(!hasInitialState);
  const [error, setError] = useState<string | null>(initialError ?? null);
  const [pendingAgentId, setPendingAgentId] = useState<string | null>(null);
  const [isRestarting, setIsRestarting] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);

  const loadRun = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    const res = await getEndlessImposterAction();
    if (!res.success || !res.data) {
      setError(res.error || "Could not load Imposter Endless.");
      setIsLoading(false);
      return;
    }
    setView(res.data);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    if (hasInitialState) return;
    void loadRun();
  }, [hasInitialState, loadRun]);

  const handlePick = async (agentId: string) => {
    if (!view || pendingAgentId || isRestarting || view.status !== "IN_PROGRESS") {
      return;
    }
    setPendingAgentId(agentId);
    const res = await submitEndlessImposterPickAction(agentId);
    setPendingAgentId(null);

    if (!res.success || !res.data) {
      toast.error(res.error || "Could not submit your pick.");
      return;
    }
    setView(res.data);

    if (!res.correct) {
      toast.error("Not the imposter — 1 heart lost");
    } else if (res.data.lastCleared?.heartRestored) {
      toast.success("10-round milestone! +1 heart restored");
    }
  };

  const handlePlayAgain = async () => {
    if (isRestarting) return;
    setIsRestarting(true);
    const res = await startNewEndlessImposterAction();
    setIsRestarting(false);
    if (!res.success || !res.data) {
      toast.error(res.error || "Could not start a new run.");
      return;
    }
    setView(res.data);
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
        <div className="board-tray p-3.5 sm:p-5 flex flex-col gap-3.5">
          <div className="h-10 w-64 rounded-lg bg-vg-well animate-pulse" />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3.5">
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
            Could not open Imposter Endless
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
    ? getAgentById(view.lastCleared.imposterAgentId)
    : undefined;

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
              Imposter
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
                href="/leaderboard?tab=endless"
                className="h-10 px-3.5 token-btn-surface text-xs font-display font-bold inline-flex items-center gap-1.5"
              >
                <Trophy className="h-3.5 w-3.5 text-vg-brass" />
                <span>Ranks</span>
              </Link>
            </div>
          </div>

          {view.failedRound && (
            <div className="pt-4 border-t border-vg-line flex flex-col gap-2.5">
              <p className="text-xs sm:text-sm font-semibold text-vg-ink">
                Final round (R{view.failedRound.roundIndex + 1}) — the other 3:{" "}
                <span className="text-vg-mint">{view.failedRound.ruleLabel}</span>
              </p>

              <div className="flex items-center gap-2 flex-wrap">
                {view.failedRound.agentIds.map((agentId) => {
                  const agent = getAgentById(agentId);
                  const isImposter = view.failedRound!.imposterAgentId === agentId;
                  return (
                    <span
                      key={agentId}
                      className={cn(
                        "px-2.5 py-1 rounded-md text-xs font-display font-bold border",
                        isImposter
                          ? "bg-vg-brass/20 border-vg-brass text-vg-brass"
                          : "bg-vg-well border-vg-line text-vg-ink-soft",
                      )}
                    >
                      {agent?.name ?? agentId}
                      {isImposter ? " (imposter)" : ""}
                    </span>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      ) : (
        <section className="board-tray p-3.5 sm:p-5 flex flex-col gap-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-col gap-0.5">
              <h2 className="font-display text-lg sm:text-xl font-black tracking-tight text-vg-ink">
                Round {view.currentRound + 1}
              </h2>
              <p className="text-xs sm:text-sm text-vg-ink-soft">
                3 agents share a hidden trait. Tap the 1 imposter who doesn&apos;t fit.
              </p>
            </div>

            {view.roundsCleared > 0 && (
              <span className="text-[11px] font-mono font-bold text-vg-ink-muted tabular-nums">
                +1 heart at R{Math.ceil((view.roundsCleared + 0.01) / 10) * 10}
              </span>
            )}
          </div>

          {view.lastCleared && (
            <div className="rounded-xl border border-vg-mint/40 bg-vg-mint-bg px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-vg-ink">
              <span className="inline-flex items-center gap-2 min-w-0">
                <Check className="h-4 w-4 text-vg-mint shrink-0" />
                <span className="truncate">
                  R{view.lastCleared.roundIndex + 1}: caught{" "}
                  <strong className="font-display font-black">
                    {lastClearedAgent?.name ?? view.lastCleared.imposterAgentId}
                  </strong>{" "}
                  — other 3: {view.lastCleared.ruleLabel}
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

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3.5">
            {view.agentIds.map((agentId) => {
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
                      sizes="(max-width: 640px) 45vw, 220px"
                      className={cn(
                        "object-cover object-top transition-all duration-200",
                        isWrong && "grayscale opacity-35",
                      )}
                    />
                    {isWrong && (
                      <div className="absolute inset-0 bg-[#1D1E20]/35 flex items-center justify-center">
                        <span className="animate-stamp-in px-2.5 py-0.5 border-2 border-vg-line-strong bg-vg-surface/95 text-vg-ink-muted font-display text-xs font-black tracking-widest uppercase rounded-sm">
                          SAFE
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
                      {agent ? `${agent.role} · ${agent.origin}` : "Agent"}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
