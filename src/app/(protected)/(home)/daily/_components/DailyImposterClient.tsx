"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  Copy,
  Flame,
  Heart,
  Loader2,
  RotateCcw,
} from "lucide-react";
import { toast } from "sonner";
import {
  getDailyImposterAction,
  submitImposterPickAction,
} from "@/actions/soloDaily";
import { getAgentById } from "@/lib/data";
import type { ImposterPublicView } from "@/lib/solo/types";
import { AgentPortrait } from "@/components/AgentPortrait";
import { cn } from "@/lib/utils";
import { CountdownText } from "./CountdownText";
import { SoloRankBadge } from "./SoloRankBadge";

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

interface LastClearedBanner {
  roundIndex: number;
  ruleLabel: string;
  imposterName: string;
}

interface DailyImposterClientProps {
  initialData?: ImposterPublicView;
  initialError?: string;
}

export function DailyImposterClient({
  initialData,
  initialError,
}: DailyImposterClientProps = {}) {
  const hasInitialState = initialData !== undefined || initialError !== undefined;
  const [view, setView] = useState<ImposterPublicView | null>(
    initialData ?? null,
  );
  const [isLoading, setIsLoading] = useState(!hasInitialState);
  const [error, setError] = useState<string | null>(initialError ?? null);

  const [pendingAgentId, setPendingAgentId] = useState<string | null>(null);
  const [lastClearedBanner, setLastClearedBanner] =
    useState<LastClearedBanner | null>(null);
  const [copiedShare, setCopiedShare] = useState(false);

  const loadImposter = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    const res = await getDailyImposterAction();
    if (!res.success || !res.data) {
      setError(res.error || "Could not load Daily Imposter.");
      setIsLoading(false);
      return;
    }
    setView(res.data);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    if (hasInitialState) return;
    void loadImposter();
  }, [hasInitialState, loadImposter]);

  const handlePick = async (agentId: string) => {
    if (!view || pendingAgentId || view.status !== "IN_PROGRESS") return;
    const prevRoundIndex = view.currentRound;
    setLastClearedBanner(null);
    setPendingAgentId(agentId);

    const res = await submitImposterPickAction(agentId);
    setPendingAgentId(null);

    if (!res.success || !res.data) {
      toast.error(res.error || "Could not submit your pick.");
      return;
    }

    setView(res.data);

    if (res.correct) {
      const clearedRound = res.data.rounds.find(
        (r) => r.roundIndex === prevRoundIndex,
      );
      if (clearedRound?.ruleLabel && clearedRound.imposterAgentId) {
        const imposterAgent = getAgentById(clearedRound.imposterAgentId);
        setLastClearedBanner({
          roundIndex: prevRoundIndex,
          ruleLabel: clearedRound.ruleLabel,
          imposterName: imposterAgent?.name ?? clearedRound.imposterAgentId,
        });
      }
    } else {
      toast.error("Not the imposter — 1 heart lost");
    }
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
            Could not open Imposter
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
              onClick={() => void loadImposter()}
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
  const activeRound =
    !isFinished
      ? view.rounds.find((r) => r.roundIndex === view.currentRound)
      : undefined;
  const clearedCount = view.rounds.filter((r) => r.cleared).length;
  const revealedRounds = view.rounds.filter((r) => r.ruleLabel !== null);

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
            <span className="px-1.5 py-0.5 rounded bg-vg-mint-bg text-vg-mint border border-vg-mint/35 font-mono text-[9px] font-black uppercase tracking-wider">
              Daily
            </span>
            <span className="font-mono text-[11px] font-bold px-1.5 py-0.5 rounded-md bg-vg-well border border-vg-line text-vg-ink-muted tabular-nums">
              #{view.puzzleNumber}
            </span>
          </div>

          <div className="flex items-center gap-1" aria-label="Round progress">
            {view.rounds.map((round) => {
              const isCurrent = !isFinished && round.roundIndex === view.currentRound;
              const isFailed =
                view.status === "LOST" && round.roundIndex === view.currentRound;

              return (
                <div
                  key={round.roundIndex}
                  className={cn(
                    "h-7 w-7 rounded-md flex items-center justify-center font-mono text-[11px] font-black tabular-nums transition",
                    round.cleared
                      ? "bg-[#147555] text-[#FAF7F0]"
                      : isFailed
                        ? "bg-vg-accent text-[#FAF7F0]"
                        : isCurrent
                          ? "bg-vg-brass text-[#1D1E20] shadow-xs"
                          : "bg-vg-well text-vg-ink-muted border border-vg-line",
                  )}
                >
                  {round.cleared ? (
                    <Check className="h-3.5 w-3.5 stroke-[2.75]" />
                  ) : (
                    round.roundIndex + 1
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {activeRound && (
            <span
              className={cn(
                "px-2 py-0.5 rounded-full text-[11px] font-display font-extrabold",
                DIFFICULTY_STYLES[activeRound.difficulty],
              )}
            >
              {DIFFICULTY_LABELS[activeRound.difficulty]}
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

          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-vg-surface-alt border border-vg-line text-[11px] text-vg-ink-muted font-semibold">
            <Clock className="h-3 w-3 text-vg-brass" />
            <CountdownText targetIso={view.nextResetAt} className="text-vg-ink font-bold" />
          </span>
        </div>
      </div>

      {isFinished && (
        <section className="board-tray p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-col gap-1.5 min-w-0">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2
                className={cn(
                  "font-display text-xl sm:text-2xl font-black tracking-tight",
                  view.status === "WON" ? "text-vg-mint" : "text-vg-accent",
                )}
              >
                {view.status === "WON" ? "Sprint Cleared" : "Out of Hearts"}
              </h2>
              <SoloRankBadge tier={view.rankTier} />
            </div>

            <div className="flex items-center gap-4 flex-wrap text-xs text-vg-ink-muted">
              <span>
                Score{" "}
                <strong className="font-mono font-bold text-vg-ink tabular-nums">
                  {view.score}
                </strong>
              </span>
              <span>
                Rounds{" "}
                <strong className="font-mono font-bold text-vg-ink tabular-nums">
                  {clearedCount}/{view.totalRounds}
                </strong>
              </span>
              <span>
                Hearts left{" "}
                <strong className="font-mono font-bold text-vg-ink tabular-nums">
                  {view.heartsRemaining}
                </strong>
              </span>
              <span className="inline-flex items-center gap-1">
                <Flame className="h-3.5 w-3.5 text-vg-brass" />
                <strong className="font-mono font-bold text-vg-ink tabular-nums">
                  {view.streak.currentStreak}d
                </strong>
                streak
              </span>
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
              href="/daily/casefile"
              className="h-10 px-4 token-btn-surface text-xs font-display font-bold inline-flex items-center gap-1.5 hover:bg-vg-surface"
            >
              <span>Play Casefile</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </section>
      )}

      {!isFinished && activeRound && (
        <section className="board-tray p-3.5 sm:p-5 flex flex-col gap-3.5">
          <div className="flex flex-col gap-0.5">
            <h2 className="font-display text-lg sm:text-xl font-black tracking-tight text-vg-ink">
              Round {activeRound.roundIndex + 1} of {view.totalRounds}
            </h2>
            <p className="text-xs sm:text-sm text-vg-ink-soft">
              3 agents share a hidden trait. Tap the 1 imposter who doesn&apos;t fit.
            </p>
          </div>

          {lastClearedBanner && (
            <div className="rounded-xl border border-vg-mint/40 bg-vg-mint-bg px-3.5 py-2 flex items-center gap-2 text-xs font-semibold text-vg-ink">
              <Check className="h-4 w-4 text-vg-mint shrink-0" />
              <span>
                Round {lastClearedBanner.roundIndex + 1} caught{" "}
                <strong className="font-display font-black">
                  {lastClearedBanner.imposterName}
                </strong>{" "}
                — the other 3: {lastClearedBanner.ruleLabel}.
              </span>
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3.5">
            {activeRound.agentIds.map((agentId) => {
              const agent = getAgentById(agentId);
              const isWrong = activeRound.wrongPicks.includes(agentId);
              const isPending = pendingAgentId === agentId;
              const disabled = isWrong || Boolean(pendingAgentId);

              return (
                <button
                  key={agentId}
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

      {revealedRounds.length > 0 && (
        <section className="board-tray p-4 sm:p-5 flex flex-col gap-3">
          <h2 className="font-display text-base font-black tracking-tight text-vg-ink pb-2 border-b border-vg-line">
            Round Breakdown
          </h2>

          <div className="divide-y divide-vg-line">
            {revealedRounds.map((round) => (
              <div
                key={round.roundIndex}
                className="py-3 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
              >
                <div className="flex flex-col gap-1.5 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={cn(
                        "font-mono text-[11px] font-black px-2 py-0.5 rounded-md tabular-nums",
                        round.cleared
                          ? "bg-[#147555] text-[#FAF7F0]"
                          : "bg-vg-accent text-[#FAF7F0]",
                      )}
                    >
                      R{round.roundIndex + 1}
                    </span>
                    <span className="text-xs sm:text-sm font-semibold text-vg-ink">
                      The other 3: {round.ruleLabel}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 flex-wrap">
                    {round.agentIds.map((agentId) => {
                      const agent = getAgentById(agentId);
                      const isImposter = round.imposterAgentId === agentId;
                      return (
                        <span
                          key={agentId}
                          className={cn(
                            "px-2 py-0.5 rounded-md text-[11px] font-display font-bold border",
                            isImposter
                              ? "bg-vg-brass/20 border-vg-brass text-vg-brass"
                              : "bg-vg-well border-vg-line text-vg-ink-soft",
                          )}
                        >
                          {agent?.name ?? agentId}
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
