"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  Coins,
  Copy,
  Crosshair,
  Flame,
  Heart,
  Loader2,
  RotateCcw,
  Shield,
  Skull,
  Target,
  Trophy,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  getKillOrTagAction,
  startNewKillOrTagAction,
  submitKillOrTagAnswerAction,
} from "@/actions/soloEndless";
import { getEndlessComboMultiplier } from "@/lib/solo/combo";
import type { KillOrTagAnswer, KillOrTagPublicView } from "@/lib/solo/types";
import { withAssetVersion } from "@/lib/assetUrl";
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

function getWeaponIconPath(weaponName: string): string {
  return `/weapons/${weaponName.trim().toLowerCase()}.webp`;
}

function StatTile({
  label,
  value,
  tone = "default",
}: {
  label: string;
  value: string | number;
  tone?: "default" | "brass" | "accent" | "mint";
}) {
  return (
    <div
      className={cn(
        "rounded-xl border px-3 py-2.5 flex flex-col gap-0.5 min-w-0",
        tone === "brass"
          ? "border-vg-brass/40 bg-vg-brass/12"
          : tone === "accent"
            ? "border-vg-accent/40 bg-vg-accent/10"
            : tone === "mint"
              ? "border-vg-mint/40 bg-vg-mint-bg"
              : "border-vg-line bg-vg-surface",
      )}
    >
      <span className="text-[10px] font-display font-bold uppercase tracking-wider text-vg-ink-muted">
        {label}
      </span>
      <span className="font-mono text-sm sm:text-base font-black text-vg-ink tabular-nums truncate">
        {value}
      </span>
    </div>
  );
}

interface KillOrTagClientProps {
  initialData?: KillOrTagPublicView;
  initialError?: string;
}

export function KillOrTagClient({
  initialData,
  initialError,
}: KillOrTagClientProps = {}) {
  const hasInitialState = initialData !== undefined || initialError !== undefined;
  const [view, setView] = useState<KillOrTagPublicView | null>(
    initialData ?? null,
  );
  const [isLoading, setIsLoading] = useState(!hasInitialState);
  const [error, setError] = useState<string | null>(initialError ?? null);
  const [pendingAnswer, setPendingAnswer] = useState<KillOrTagAnswer | null>(
    null,
  );
  const [isRestarting, setIsRestarting] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const [weaponFailed, setWeaponFailed] = useState(false);

  const loadRun = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    const res = await getKillOrTagAction();
    if (!res.success || !res.data) {
      setError(res.error || "Could not load Kill or Tag?.");
      setIsLoading(false);
      return;
    }
    setView(res.data);
    setWeaponFailed(false);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    if (hasInitialState) return;
    void loadRun();
  }, [hasInitialState, loadRun]);

  const weaponName =
    view?.kind === "DAMAGE" && typeof view.meta.weapon === "string"
      ? view.meta.weapon
      : "";

  useEffect(() => {
    setWeaponFailed(false);
  }, [weaponName]);

  const handleAnswer = async (answer: KillOrTagAnswer) => {
    if (!view || pendingAnswer || isRestarting || view.status !== "IN_PROGRESS") {
      return;
    }
    setPendingAnswer(answer);
    const res = await submitKillOrTagAnswerAction(answer);
    setPendingAnswer(null);

    if (!res.success || !res.data) {
      toast.error(res.error || "Could not submit your call.");
      return;
    }
    setView(res.data);

    if (!res.correct) {
      toast.error("Bad call — 1 heart lost");
    } else if (res.data.lastCleared?.heartRestored) {
      toast.success("10-round milestone! +1 heart restored");
    }
  };

  const handlePlayAgain = async () => {
    if (isRestarting) return;
    setIsRestarting(true);
    const res = await startNewKillOrTagAction();
    setIsRestarting(false);
    if (!res.success || !res.data) {
      toast.error(res.error || "Could not start a new run.");
      return;
    }
    setView(res.data);
    setWeaponFailed(false);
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
      <div className="w-full max-w-3xl mx-auto flex flex-col gap-3.5">
        <div className="h-12 w-full rounded-xl bg-vg-surface border border-vg-line animate-pulse" />
        <div className="board-tray p-4 sm:p-6 flex flex-col gap-4">
          <div className="h-32 w-full rounded-xl bg-vg-well border border-vg-line animate-pulse" />
          <div className="grid grid-cols-2 gap-3">
            <div className="h-14 rounded-xl bg-vg-well border border-vg-line animate-pulse" />
            <div className="h-14 rounded-xl bg-vg-well border border-vg-line animate-pulse" />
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
            Could not open Kill or Tag?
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

  const headHits = Number(view.meta.head ?? 0);
  const bodyHits = Number(view.meta.body ?? 0);
  const legHits = Number(view.meta.leg ?? 0);
  const hitSummaryParts: string[] = [];
  if (headHits > 0) hitSummaryParts.push(`${headHits}H`);
  if (bodyHits > 0) hitSummaryParts.push(`${bodyHits}B`);
  if (legHits > 0) hitSummaryParts.push(`${legHits}L`);

  return (
    <div className="w-full max-w-3xl mx-auto flex flex-col gap-3.5 pb-6 select-none">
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
              Kill or Tag?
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
                href="/leaderboard?tab=endless&mode=kill-or-tag"
                className="h-10 px-3.5 token-btn-surface text-xs font-display font-bold inline-flex items-center gap-1.5"
              >
                <Trophy className="h-3.5 w-3.5 text-vg-brass" />
                <span>Ranks</span>
              </Link>
            </div>
          </div>

          {view.failedRound && (
            <div className="pt-4 border-t border-vg-line flex flex-col gap-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-semibold text-vg-ink-muted">
                  Final round (R{view.failedRound.roundIndex + 1})
                </span>
                <span className="px-2 py-0.5 rounded-md bg-vg-brass/20 border border-vg-brass/50 text-vg-brass font-mono text-[11px] font-black">
                  Answer: {view.failedRound.correctAnswer}
                </span>
              </div>
              <p className="text-sm font-medium text-vg-ink">
                {view.failedRound.prompt}
              </p>
              <p className="font-mono text-xs sm:text-sm font-bold text-vg-mint tabular-nums">
                {view.failedRound.explanation}
              </p>
            </div>
          )}
        </section>
      ) : (
        <section className="board-tray p-4 sm:p-6 flex flex-col gap-4">
          {view.lastOutcome ? (
            <div
              className={cn(
                "rounded-xl border px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-vg-ink",
                view.lastOutcome.correct
                  ? "border-vg-mint/40 bg-vg-mint-bg"
                  : "border-vg-accent/45 bg-vg-accent/12",
              )}
            >
              <span className="inline-flex items-center gap-2 min-w-0">
                {view.lastOutcome.correct ? (
                  <Check className="h-4 w-4 text-vg-mint shrink-0" />
                ) : (
                  <X className="h-4 w-4 text-vg-accent shrink-0" />
                )}
                <span className="truncate font-mono text-[11px] sm:text-xs tabular-nums">
                  {view.lastOutcome.correct
                    ? `R${view.lastOutcome.roundIndex + 1} (${view.lastOutcome.correctAnswer}): ${view.lastOutcome.explanation}`
                    : `R${view.lastOutcome.roundIndex + 1} missed — answer was ${view.lastOutcome.correctAnswer}: ${view.lastOutcome.explanation}`}
                </span>
              </span>
              <span className="inline-flex items-center gap-1.5 shrink-0 font-mono text-[11px] font-black">
                {view.lastOutcome.correct ? (
                  <>
                    <span className="text-vg-mint">
                      +{view.lastOutcome.pointsEarned}
                    </span>
                    {view.lastOutcome.heartRestored && (
                      <span className="px-1.5 py-0.5 rounded bg-vg-brass text-[#1D1E20] text-[10px]">
                        +1 heart
                      </span>
                    )}
                  </>
                ) : (
                  <span className="text-vg-accent">-1 heart</span>
                )}
              </span>
            </div>
          ) : view.lastCleared ? (
            <div className="rounded-xl border border-vg-mint/40 bg-vg-mint-bg px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-vg-ink">
              <span className="inline-flex items-center gap-2 min-w-0">
                <Check className="h-4 w-4 text-vg-mint shrink-0" />
                <span className="truncate font-mono text-[11px] sm:text-xs tabular-nums">
                  R{view.lastCleared.roundIndex + 1} ({view.lastCleared.correctAnswer}):{" "}
                  {view.lastCleared.explanation}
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
          ) : null}

          <div className="tile-well border border-vg-line p-4 sm:p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <h2 className="font-display text-xl sm:text-2xl font-black tracking-tight text-vg-ink">
                {view.title}
              </h2>
              <span
                className={cn(
                  "px-2.5 py-0.5 rounded-full text-[11px] font-display font-extrabold inline-flex items-center gap-1",
                  view.kind === "DAMAGE"
                    ? "bg-vg-accent/15 text-vg-accent border border-vg-accent/35"
                    : "bg-vg-mint-bg text-vg-mint border border-vg-mint/35",
                )}
              >
                {view.kind === "DAMAGE" ? (
                  <>
                    <Target className="h-3 w-3" />
                    <span>Damage Check</span>
                  </>
                ) : (
                  <>
                    <Coins className="h-3 w-3" />
                    <span>Economy Math</span>
                  </>
                )}
              </span>
            </div>

            {view.kind === "DAMAGE" ? (
              <div className="flex flex-col gap-4">
                <div className="rounded-xl bg-[#1D1E20] border border-vg-line-strong px-4 py-5 flex items-center justify-center min-h-[116px]">
                  {weaponFailed || !weaponName ? (
                    <div className="flex items-center gap-2 text-vg-brass">
                      <Crosshair className="h-7 w-7" />
                      <span className="font-display text-lg font-black text-[#FAF7F0]">
                        {weaponName || "Weapon"}
                      </span>
                    </div>
                  ) : (
                    <img
                      src={withAssetVersion(getWeaponIconPath(weaponName))}
                      alt={weaponName}
                      loading="eager"
                      fetchPriority="high"
                      draggable={false}
                      className="max-h-20 w-auto object-contain select-none"
                      onError={() => setWeaponFailed(true)}
                    />
                  )}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <StatTile label="Weapon" value={weaponName || "—"} />
                  <StatTile
                    label="Range"
                    value={`${view.meta.distanceM ?? "—"}m`}
                  />
                  <StatTile
                    label="Target"
                    value={`${view.meta.hp ?? "—"} HP`}
                    tone="brass"
                  />
                  <StatTile
                    label="Hits"
                    value={hitSummaryParts.join(" + ") || "—"}
                    tone="accent"
                  />
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <StatTile
                  label="Current"
                  value={`${view.meta.currentCredits ?? 0} cr`}
                />
                <StatTile
                  label="Loss Bonus"
                  value={`+${view.meta.lossBonus ?? 0}`}
                  tone="brass"
                />
                <StatTile
                  label="Kills / Plant"
                  value={`${view.meta.kills ?? 0}K · ${view.meta.planted === "Yes" ? "+300" : "No"}`}
                  tone="mint"
                />
                <StatTile
                  label="Full Buy"
                  value={`${view.meta.targetCost ?? 3900} cr`}
                  tone="accent"
                />
              </div>
            )}

            <p className="text-sm sm:text-base font-medium text-vg-ink-soft leading-relaxed">
              {view.prompt}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {view.answerChoices.map((choice) => {
              const isLethalOrNo = choice === "DEAD" || choice === "NO";
              const isPending = pendingAnswer === choice;

              return (
                <button
                  key={`${view.currentRound}-${choice}`}
                  type="button"
                  disabled={Boolean(pendingAnswer)}
                  onClick={() => void handleAnswer(choice)}
                  className={cn(
                    "h-14 rounded-xl font-display text-base sm:text-lg font-black tracking-wide inline-flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-60 active:translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vg-accent",
                    isLethalOrNo
                      ? "token-btn-red hover:bg-vg-accent-hover"
                      : "border-2 border-vg-mint/60 bg-vg-mint-bg text-vg-mint shadow-[0_3px_0_rgba(0,0,0,0.22)] hover:brightness-105",
                  )}
                >
                  {isPending ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : choice === "DEAD" ? (
                    <Skull className="h-5 w-5" />
                  ) : choice === "ALIVE" ? (
                    <Shield className="h-5 w-5" />
                  ) : choice === "YES" ? (
                    <Check className="h-5 w-5" />
                  ) : (
                    <X className="h-5 w-5" />
                  )}
                  <span>{choice}</span>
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
