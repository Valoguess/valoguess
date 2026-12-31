"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Compass,
  Copy,
  Crosshair,
  Flag,
  Flame,
  Heart,
  Loader2,
  RotateCcw,
  Trophy,
} from "lucide-react";
import { toast } from "sonner";
import {
  getMapCalloutsAction,
  startNewMapCalloutsAction,
  submitMapCalloutsAnswerAction,
} from "@/actions/soloEndless";
import { getEndlessComboMultiplier } from "@/lib/solo/endlessImposter";
import type {
  MapCalloutGuessReveal,
  MapCalloutsPublicView,
} from "@/lib/solo/types";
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

function clampCoord(value: number): number {
  return Math.max(0, Math.min(1, Number(value.toFixed(4))));
}

function clampPct(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function getRevealVerdict(reveal: MapCalloutGuessReveal): {
  title: string;
  toneClass: string;
  barClass: string;
} {
  if (!reveal.hit) {
    return {
      title: "Too Far — 1 Heart Lost",
      toneClass: "text-vg-accent",
      barClass: "bg-vg-accent",
    };
  }
  const ratio = reveal.maxPoints > 0 ? reveal.pointsEarned / reveal.maxPoints : 0;
  if (reveal.metersOff <= 3 || ratio >= 0.99) {
    return {
      title: "Bullseye!",
      toneClass: "text-vg-brass",
      barClass: "bg-vg-brass",
    };
  }
  if (ratio >= 0.75) {
    return {
      title: "Spot On",
      toneClass: "text-vg-mint",
      barClass: "bg-vg-mint",
    };
  }
  return {
    title: "On Target",
    toneClass: "text-vg-mint",
    barClass: "bg-vg-mint",
  };
}

function MinimapPlaceholder({ mapName }: { mapName: string }) {
  return (
    <div
      className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#1D1E20] text-center p-6"
      style={{
        backgroundImage:
          "linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)",
        backgroundSize: "10% 10%",
      }}
    >
      <div className="h-11 w-11 rounded-xl border border-vg-brass/40 bg-vg-brass/15 flex items-center justify-center text-vg-brass">
        <Compass className="h-5 w-5" />
      </div>
      <span className="font-display text-lg font-black tracking-tight text-[#FAF7F0]">
        {mapName}
      </span>
      <span className="text-[11px] font-mono font-semibold text-[#C8CFD8]/80 max-w-[220px]">
        Minimap preview unavailable · coordinates active
      </span>
    </div>
  );
}

function GeoGuessrRevealMap({
  reveal,
  compact = false,
}: {
  reveal: MapCalloutGuessReveal;
  compact?: boolean;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [reveal.minimapPath]);

  const showPlaceholder = reveal.hasAssetPlaceholder || imgFailed;
  const guessXPct = reveal.guessX * 100;
  const guessYPct = reveal.guessY * 100;
  const targetXPct = reveal.targetX * 100;
  const targetYPct = reveal.targetY * 100;
  const midXPct = clampPct((guessXPct + targetXPct) / 2, 14, 86);
  const midYPct = clampPct(
    (guessYPct + targetYPct) / 2 - (reveal.distance < 0.02 ? 7 : 0),
    14,
    86,
  );
  const distanceLabel =
    reveal.metersOff <= 3
      ? "0.0m · Bullseye"
      : `${reveal.metersOff.toFixed(1)}m off`;

  return (
    <div
      className={cn(
        "relative aspect-square w-full mx-auto rounded-xl overflow-hidden bg-[#1D1E20] border border-vg-line shadow-[inset_0_0_0_1px_rgba(255,255,255,0.04)]",
        compact ? "max-w-[260px]" : "max-w-[520px]",
      )}
    >
      {showPlaceholder ? (
        <MinimapPlaceholder mapName={reveal.mapName} />
      ) : (
        <img
          src={reveal.minimapPath}
          alt={`${reveal.mapName} minimap`}
          draggable={false}
          className="h-full w-full object-contain select-none pointer-events-none"
          onError={() => setImgFailed(true)}
        />
      )}

      <svg
        viewBox="0 0 100 100"
        className="absolute inset-0 h-full w-full pointer-events-none"
        aria-hidden="true"
      >
        <circle
          cx={targetXPct}
          cy={targetYPct}
          r={reveal.threshold * 100}
          fill="rgba(20, 117, 85, 0.14)"
          stroke="rgba(52, 211, 153, 0.6)"
          strokeWidth="0.5"
          strokeDasharray="1.8 1.2"
        />
        <line
          x1={guessXPct}
          y1={guessYPct}
          x2={targetXPct}
          y2={targetYPct}
          stroke="rgba(15, 17, 19, 0.85)"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <line
          x1={guessXPct}
          y1={guessYPct}
          x2={targetXPct}
          y2={targetYPct}
          stroke="#FAF7F0"
          strokeWidth="0.65"
          strokeDasharray="1.8 1.3"
          strokeLinecap="round"
        />
      </svg>

      <div
        className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none"
        style={{ left: `${targetXPct}%`, top: `${targetYPct}%` }}
      >
        <span
          className={cn(
            "flex items-center justify-center rounded-full bg-[#147555] text-[#FAF7F0] border-2 border-[#FAF7F0] shadow-[0_2px_8px_rgba(0,0,0,0.55)]",
            compact ? "h-5 w-5" : "h-7 w-7",
          )}
        >
          <Flag className={compact ? "h-2.5 w-2.5" : "h-3.5 w-3.5"} />
        </span>
      </div>

      <div
        className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none"
        style={{ left: `${guessXPct}%`, top: `${guessYPct}%` }}
      >
        <span
          className={cn(
            "flex items-center justify-center rounded-full bg-vg-accent text-[#FAF7F0] border-2 border-[#FAF7F0] shadow-[0_2px_8px_rgba(0,0,0,0.55)]",
            compact ? "h-5 w-5" : "h-7 w-7",
          )}
        >
          <Crosshair className={compact ? "h-2.5 w-2.5" : "h-3.5 w-3.5"} />
        </span>
      </div>

      {!compact && (
        <div
          className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none"
          style={{ left: `${midXPct}%`, top: `${midYPct}%` }}
        >
          <span className="px-2 py-0.5 rounded-full bg-[#111315]/90 border border-[#FAF7F0]/35 text-[#FAF7F0] font-mono text-[11px] font-black whitespace-nowrap shadow-md tabular-nums">
            {distanceLabel}
          </span>
        </div>
      )}
    </div>
  );
}

export function MapCalloutsClient() {
  const [view, setView] = useState<MapCalloutsPublicView | null>(null);
  const [reveal, setReveal] = useState<MapCalloutGuessReveal | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedPin, setSelectedPin] = useState<{ x: number; y: number } | null>(
    null,
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRestarting, setIsRestarting] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const mapRef = useRef<HTMLDivElement | null>(null);

  const loadRun = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    const res = await getMapCalloutsAction();
    if (!res.success || !res.data) {
      setError(res.error || "Could not load Map Callouts.");
      setIsLoading(false);
      return;
    }
    setView(res.data);
    setReveal(null);
    setSelectedPin(null);
    setImgFailed(false);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    void loadRun();
  }, [loadRun]);

  useEffect(() => {
    setImgFailed(false);
  }, [view?.mapId]);

  const handleMapClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!view || view.status !== "IN_PROGRESS" || reveal) return;
    if (isSubmitting || isRestarting) return;
    const rect = mapRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    const x = clampCoord((event.clientX - rect.left) / rect.width);
    const y = clampCoord((event.clientY - rect.top) / rect.height);
    setSelectedPin({ x, y });
  };

  const handleLockPin = useCallback(async () => {
    if (
      !view ||
      view.status !== "IN_PROGRESS" ||
      reveal ||
      !selectedPin ||
      isSubmitting
    ) {
      return;
    }
    setIsSubmitting(true);
    const res = await submitMapCalloutsAnswerAction({
      kind: "PINPOINT",
      x: selectedPin.x,
      y: selectedPin.y,
    });
    setIsSubmitting(false);

    if (!res.success || !res.data) {
      toast.error(res.error || "Could not submit your pin.");
      return;
    }

    setView(res.data);
    setSelectedPin(null);

    if (res.data.status === "IN_PROGRESS" && res.data.lastGuess) {
      setReveal(res.data.lastGuess);
    } else {
      setReveal(null);
    }

    if (!res.correct) {
      toast.error("Too far off — 1 heart lost");
    } else if (res.data.lastGuess?.heartRestored) {
      toast.success("10-round milestone! +1 heart restored");
    }
  }, [isSubmitting, reveal, selectedPin, view]);

  const handleNextRound = useCallback(() => {
    setReveal(null);
    setSelectedPin(null);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== " " && event.key !== "Enter") return;
      const tag = document.activeElement?.tagName;
      if (
        tag === "BUTTON" ||
        tag === "A" ||
        tag === "INPUT" ||
        tag === "TEXTAREA"
      ) {
        return;
      }
      if (reveal) {
        event.preventDefault();
        handleNextRound();
        return;
      }
      if (selectedPin && view?.status === "IN_PROGRESS" && !isSubmitting) {
        event.preventDefault();
        void handleLockPin();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleLockPin, handleNextRound, isSubmitting, reveal, selectedPin, view?.status]);

  const handlePlayAgain = async () => {
    if (isRestarting) return;
    setIsRestarting(true);
    const res = await startNewMapCalloutsAction();
    setIsRestarting(false);
    if (!res.success || !res.data) {
      toast.error(res.error || "Could not start a new run.");
      return;
    }
    setView(res.data);
    setReveal(null);
    setSelectedPin(null);
    setImgFailed(false);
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
        <div className="board-tray p-3.5 sm:p-5 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-4">
          <div className="aspect-square w-full max-w-[520px] mx-auto rounded-xl bg-vg-well border border-vg-line animate-pulse" />
          <div className="h-64 rounded-xl bg-vg-well border border-vg-line animate-pulse" />
        </div>
      </div>
    );
  }

  if (error || !view) {
    return (
      <div className="w-full max-w-xl mx-auto py-8">
        <div className="board-tray p-6 flex flex-col items-center text-center gap-3">
          <h1 className="font-display text-xl font-black text-vg-ink">
            Could not open Map Callouts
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
  const showPlaceholder = view.hasAssetPlaceholder || imgFailed;
  const activeReveal = reveal;
  const verdict = activeReveal ? getRevealVerdict(activeReveal) : null;
  const activeRevealPct = activeReveal
    ? Math.max(
        0,
        Math.min(100, (activeReveal.pointsEarned / activeReveal.maxPoints) * 100),
      )
    : 0;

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
              Map Callouts
            </h1>
            <span className="px-1.5 py-0.5 rounded bg-vg-brass/18 text-vg-brass border border-vg-brass/40 font-mono text-[9px] font-black uppercase tracking-wider">
              Endless
            </span>
          </div>

          <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-md bg-vg-well border border-vg-line text-vg-ink-soft tabular-nums">
            Round {activeReveal ? activeReveal.roundIndex + 1 : view.currentRound + 1}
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
            {view.score.toLocaleString()} pts
          </span>

          <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-md bg-vg-surface-alt border border-vg-line text-vg-ink-muted tabular-nums">
            PB {view.personalBest.bestScore.toLocaleString()}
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
                    {view.score.toLocaleString()}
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
                    {view.personalBest.bestScore.toLocaleString()} pts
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
                href="/leaderboard?tab=endless&mode=map-callouts"
                className="h-10 px-3.5 token-btn-surface text-xs font-display font-bold inline-flex items-center gap-1.5"
              >
                <Trophy className="h-3.5 w-3.5 text-vg-brass" />
                <span>Ranks</span>
              </Link>
            </div>
          </div>

          {view.lastGuess ? (
            <div className="pt-4 border-t border-vg-line grid grid-cols-1 sm:grid-cols-[260px_1fr] gap-4 items-center">
              <GeoGuessrRevealMap reveal={view.lastGuess} compact />

              <div className="flex flex-col gap-2">
                <p className="text-xs font-semibold text-vg-ink-muted">
                  Final round (R{view.lastGuess.roundIndex + 1})
                </p>
                <p className="font-display text-xl font-black text-vg-ink">
                  {view.lastGuess.calloutName}
                </p>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2 py-0.5 rounded-md bg-vg-well border border-vg-line text-xs font-display font-bold text-vg-ink-soft">
                    {view.lastGuess.mapName}
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-vg-surface-alt border border-vg-line text-xs font-medium text-vg-ink-muted">
                    {view.lastGuess.zone}
                  </span>
                  <span className="font-mono text-xs font-black text-vg-accent tabular-nums">
                    {view.lastGuess.metersOff.toFixed(1)}m off
                  </span>
                </div>
                <p className="font-mono text-xs font-bold text-vg-ink-soft tabular-nums">
                  +{view.lastGuess.pointsEarned.toLocaleString()} /{" "}
                  {view.lastGuess.maxPoints.toLocaleString()} pts
                </p>
              </div>
            </div>
          ) : view.failedRound ? (
            <div className="pt-4 border-t border-vg-line flex flex-col gap-1.5">
              <p className="text-xs sm:text-sm font-semibold text-vg-ink">
                Final callout (R{view.failedRound.roundIndex + 1})
              </p>
              <p className="font-display text-xl font-black text-vg-ink">
                {view.failedRound.calloutName}
              </p>
              <p className="text-xs text-vg-ink-muted">
                {view.failedRound.mapName} · {view.failedRound.zone}
              </p>
            </div>
          ) : null}
        </section>
      ) : activeReveal && verdict ? (
        <section className="board-tray p-3.5 sm:p-5 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-4 items-start">
          <div className="flex flex-col gap-2.5 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-display text-sm sm:text-base font-black text-vg-ink truncate">
                  {activeReveal.mapName}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-vg-well border border-vg-line text-[10px] font-display font-bold text-vg-ink-muted shrink-0">
                  Distance Reveal
                </span>
              </div>

              <span className="font-mono text-[11px] font-bold text-vg-ink-muted tabular-nums">
                {activeReveal.metersOff.toFixed(1)}m off
              </span>
            </div>

            <GeoGuessrRevealMap reveal={activeReveal} />
          </div>

          <div className="tile-well p-4 border border-vg-line flex flex-col gap-4 lg:mt-8">
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center gap-2 flex-wrap">
                <h2
                  className={cn(
                    "font-display text-xl font-black tracking-tight",
                    verdict.toneClass,
                  )}
                >
                  {verdict.title}
                </h2>
                {activeReveal.heartRestored && (
                  <span className="px-2 py-0.5 rounded-full bg-vg-brass text-[#1D1E20] font-mono text-[10px] font-black">
                    +1 heart
                  </span>
                )}
              </div>

              <p className="text-xs text-vg-ink-soft leading-relaxed">
                <span className="font-mono font-bold text-vg-ink tabular-nums">
                  {activeReveal.metersOff.toFixed(1)}m
                </span>{" "}
                away from{" "}
                <strong className="font-display font-black text-vg-ink">
                  {activeReveal.calloutName}
                </strong>{" "}
                ({activeReveal.zone})
              </p>
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-[11px] font-display font-bold uppercase tracking-wider text-vg-ink-muted">
                  Round Score
                </span>
                <span className="font-mono text-sm font-black text-vg-ink tabular-nums">
                  +{activeReveal.pointsEarned.toLocaleString()} /{" "}
                  {activeReveal.maxPoints.toLocaleString()} pts
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-vg-surface border border-vg-line overflow-hidden">
                <div
                  className={cn(
                    "h-full rounded-full transition-all duration-300",
                    verdict.barClass,
                  )}
                  style={{ width: `${activeRevealPct}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-[11px] font-semibold">
              <div className="rounded-lg border border-vg-line bg-vg-surface px-2.5 py-2 flex items-center gap-1.5 text-vg-ink-soft">
                <span className="h-2.5 w-2.5 rounded-full bg-vg-accent shrink-0" />
                <span>Your pin</span>
              </div>
              <div className="rounded-lg border border-vg-line bg-vg-surface px-2.5 py-2 flex items-center gap-1.5 text-vg-ink-soft">
                <span className="h-2.5 w-2.5 rounded-full bg-[#147555] shrink-0" />
                <span>Actual spot</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleNextRound}
              className="h-11 w-full token-btn-red text-sm font-display font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Next Round</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <p className="text-[11px] font-medium text-vg-ink-muted text-center">
              Press Space or Enter to continue
            </p>
          </div>
        </section>
      ) : (
        <section className="board-tray p-3.5 sm:p-5 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-4 items-start">
          <div className="flex flex-col gap-2.5 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-display text-sm sm:text-base font-black text-vg-ink truncate">
                  {view.mapName}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-vg-well border border-vg-line text-[10px] font-display font-bold text-vg-ink-muted shrink-0">
                  Up to {view.maxRoundPoints.toLocaleString()} pts
                </span>
              </div>

              {selectedPin && (
                <span className="font-mono text-[11px] font-bold text-vg-ink-muted tabular-nums">
                  {Math.round(selectedPin.x * 100)}%,{" "}
                  {Math.round(selectedPin.y * 100)}%
                </span>
              )}
            </div>

            <div
              ref={mapRef}
              onClick={handleMapClick}
              role="button"
              tabIndex={0}
              aria-label={`Click on ${view.mapName} minimap to pin ${view.targetCalloutName ?? "callout"}`}
              className={cn(
                "relative aspect-square w-full max-w-[520px] mx-auto rounded-xl overflow-hidden bg-[#1D1E20] border border-vg-line shadow-[inset_0_0_0_1px_rgba(255,255,255,0.04)]",
                !isSubmitting && "cursor-crosshair",
              )}
            >
              {showPlaceholder ? (
                <MinimapPlaceholder mapName={view.mapName} />
              ) : (
                <img
                  src={view.minimapPath}
                  alt={`${view.mapName} minimap`}
                  draggable={false}
                  className="h-full w-full object-contain pointer-events-none select-none"
                  onError={() => setImgFailed(true)}
                />
              )}

              {selectedPin && (
                <div
                  className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none"
                  style={{
                    left: `${selectedPin.x * 100}%`,
                    top: `${selectedPin.y * 100}%`,
                  }}
                >
                  <span className="relative flex h-7 w-7 items-center justify-center rounded-full bg-vg-accent text-[#FAF7F0] border-2 border-[#FAF7F0] shadow-[0_2px_8px_rgba(0,0,0,0.5)]">
                    <Crosshair className="h-4 w-4" />
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="tile-well p-4 border border-vg-line flex flex-col gap-3.5 lg:mt-8">
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-display text-xl font-black tracking-tight text-vg-ink">
                  {view.targetCalloutName}
                </h2>
                {view.targetZone && (
                  <span className="px-2 py-0.5 rounded-md bg-vg-surface border border-vg-line text-[11px] font-display font-bold text-vg-ink-soft">
                    {view.targetZone}
                  </span>
                )}
              </div>
              <p className="text-xs text-vg-ink-soft leading-relaxed">
                Drop your pin on the minimap. Closer pins earn up to{" "}
                <strong className="font-mono font-bold text-vg-ink tabular-nums">
                  {view.maxRoundPoints.toLocaleString()}
                </strong>{" "}
                pts.
              </p>
            </div>

            <div className="flex flex-col gap-2.5">
              <div className="rounded-lg border border-vg-line bg-vg-surface px-3 py-2.5 flex items-center justify-between text-xs">
                <span className="text-vg-ink-muted font-medium">Pin</span>
                <span className="font-mono font-bold text-vg-ink tabular-nums">
                  {selectedPin
                    ? `X ${Math.round(selectedPin.x * 100)}% · Y ${Math.round(selectedPin.y * 100)}%`
                    : "Click map to place"}
                </span>
              </div>

              <button
                type="button"
                disabled={!selectedPin || isSubmitting}
                onClick={() => void handleLockPin()}
                className="h-11 w-full token-btn-red text-sm font-display font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Crosshair className="h-4 w-4" />
                )}
                <span>Lock Pin</span>
              </button>
            </div>

            {view.roundsCleared > 0 && (
              <p className="text-[11px] font-mono font-bold text-vg-ink-muted text-center pt-1 border-t border-vg-line/70 tabular-nums">
                +1 heart at R{Math.ceil((view.roundsCleared + 0.01) / 10) * 10}
              </p>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
