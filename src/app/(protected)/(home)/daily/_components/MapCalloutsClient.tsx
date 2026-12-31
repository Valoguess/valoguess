"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  Compass,
  Copy,
  Crosshair,
  Flame,
  Heart,
  Loader2,
  MapPin,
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
import type { MapCalloutsPublicView } from "@/lib/solo/types";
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

export function MapCalloutsClient() {
  const [view, setView] = useState<MapCalloutsPublicView | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedPin, setSelectedPin] = useState<{ x: number; y: number } | null>(
    null,
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pendingOptionId, setPendingOptionId] = useState<string | null>(null);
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
    if (!view || view.status !== "IN_PROGRESS" || view.style !== "PINPOINT") {
      return;
    }
    if (isSubmitting || isRestarting) return;
    const rect = mapRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    const x = clampCoord((event.clientX - rect.left) / rect.width);
    const y = clampCoord((event.clientY - rect.top) / rect.height);
    setSelectedPin({ x, y });
  };

  const handleLockPin = async () => {
    if (
      !view ||
      view.status !== "IN_PROGRESS" ||
      view.style !== "PINPOINT" ||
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

    if (!res.correct) {
      toast.error("Off target — 1 heart lost");
    } else if (res.data.lastCleared?.heartRestored) {
      toast.success("10-round milestone! +1 heart restored");
    }
  };

  const handleChoicePick = async (calloutId: string) => {
    if (
      !view ||
      view.status !== "IN_PROGRESS" ||
      view.style !== "CHOICE" ||
      isSubmitting
    ) {
      return;
    }
    setIsSubmitting(true);
    setPendingOptionId(calloutId);
    const res = await submitMapCalloutsAnswerAction({
      kind: "CHOICE",
      calloutId,
    });
    setIsSubmitting(false);
    setPendingOptionId(null);

    if (!res.success || !res.data) {
      toast.error(res.error || "Could not submit your answer.");
      return;
    }

    setView(res.data);
    setSelectedPin(null);

    if (!res.correct) {
      toast.error("Wrong callout — 1 heart lost");
    } else if (res.data.lastCleared?.heartRestored) {
      toast.success("10-round milestone! +1 heart restored");
    }
  };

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
                href="/leaderboard?tab=endless&mode=map-callouts"
                className="h-10 px-3.5 token-btn-surface text-xs font-display font-bold inline-flex items-center gap-1.5"
              >
                <Trophy className="h-3.5 w-3.5 text-vg-brass" />
                <span>Ranks</span>
              </Link>
            </div>
          </div>

          {view.failedRound && (
            <div className="pt-4 border-t border-vg-line grid grid-cols-1 sm:grid-cols-[200px_1fr] gap-4 items-center">
              <div className="relative aspect-square w-full max-w-[200px] mx-auto rounded-xl overflow-hidden bg-[#1D1E20] border border-vg-line">
                {showPlaceholder ? (
                  <MinimapPlaceholder mapName={view.failedRound.mapName} />
                ) : (
                  <img
                    src={view.minimapPath}
                    alt={`${view.failedRound.mapName} minimap`}
                    className="h-full w-full object-contain"
                    onError={() => setImgFailed(true)}
                  />
                )}
                <div
                  className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none"
                  style={{
                    left: `${view.failedRound.x * 100}%`,
                    top: `${view.failedRound.y * 100}%`,
                  }}
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-vg-accent text-[#FAF7F0] border-2 border-[#FAF7F0] shadow-md">
                    <MapPin className="h-3.5 w-3.5" />
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <p className="text-xs sm:text-sm font-semibold text-vg-ink">
                  Missed callout (R{view.failedRound.roundIndex + 1})
                </p>
                <p className="font-display text-xl font-black text-vg-ink">
                  {view.failedRound.calloutName}
                </p>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2 py-0.5 rounded-md bg-vg-well border border-vg-line text-xs font-display font-bold text-vg-ink-soft">
                    {view.failedRound.mapName}
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-vg-surface-alt border border-vg-line text-xs font-medium text-vg-ink-muted">
                    {view.failedRound.zone}
                  </span>
                  <span className="font-mono text-[11px] font-bold text-vg-ink-muted tabular-nums">
                    ({(view.failedRound.x * 100).toFixed(0)}%, {(view.failedRound.y * 100).toFixed(0)}%)
                  </span>
                </div>
              </div>
            </div>
          )}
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
                  {view.style === "PINPOINT" ? "Pinpoint" : "Name the Pin"}
                </span>
              </div>

              {view.style === "PINPOINT" && selectedPin && (
                <span className="font-mono text-[11px] font-bold text-vg-ink-muted tabular-nums">
                  {Math.round(selectedPin.x * 100)}%, {Math.round(selectedPin.y * 100)}%
                </span>
              )}
            </div>

            <div
              ref={mapRef}
              onClick={handleMapClick}
              role={view.style === "PINPOINT" ? "button" : undefined}
              tabIndex={view.style === "PINPOINT" ? 0 : undefined}
              aria-label={
                view.style === "PINPOINT"
                  ? `Click on ${view.mapName} minimap to pin ${view.targetCalloutName ?? "callout"}`
                  : `${view.mapName} minimap showing marked callout`
              }
              className={cn(
                "relative aspect-square w-full max-w-[520px] mx-auto rounded-xl overflow-hidden bg-[#1D1E20] border border-vg-line shadow-[inset_0_0_0_1px_rgba(255,255,255,0.04)]",
                view.style === "PINPOINT" && !isSubmitting && "cursor-crosshair",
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

              {view.style === "PINPOINT" && selectedPin && (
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

              {view.style === "CHOICE" && view.pinPosition && (
                <div
                  className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none"
                  style={{
                    left: `${view.pinPosition.x * 100}%`,
                    top: `${view.pinPosition.y * 100}%`,
                  }}
                >
                  <span className="absolute inset-0 rounded-full bg-vg-brass/50 animate-ping" />
                  <span className="relative flex h-7 w-7 items-center justify-center rounded-full bg-vg-brass text-[#1D1E20] border-2 border-[#FAF7F0] shadow-[0_2px_8px_rgba(0,0,0,0.5)]">
                    <MapPin className="h-4 w-4" />
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="tile-well p-4 border border-vg-line flex flex-col gap-3.5 lg:mt-8">
            <div className="flex flex-col gap-1">
              <h2 className="font-display text-xl font-black tracking-tight text-vg-ink">
                {view.style === "PINPOINT"
                  ? view.targetCalloutName
                  : "Which callout is pinned?"}
              </h2>
              <p className="text-xs text-vg-ink-soft leading-relaxed">
                {view.style === "PINPOINT"
                  ? `Tap the map to place your pin${view.targetZone ? ` (${view.targetZone})` : ""}, then lock it in.`
                  : "Pick the matching callout name for the pulsing brass marker."}
              </p>
            </div>

            {view.lastCleared && (
              <div className="rounded-xl border border-vg-mint/40 bg-vg-mint-bg px-3 py-2 flex items-center justify-between gap-2 text-xs font-semibold text-vg-ink">
                <span className="inline-flex items-center gap-1.5 min-w-0">
                  <Check className="h-3.5 w-3.5 text-vg-mint shrink-0" />
                  <span className="truncate">
                    {view.lastCleared.mapName} · {view.lastCleared.calloutName}
                  </span>
                </span>
                <span className="font-mono text-[11px] font-black text-vg-mint shrink-0 tabular-nums">
                  +{view.lastCleared.pointsEarned}
                </span>
              </div>
            )}

            {view.style === "PINPOINT" ? (
              <div className="flex flex-col gap-2.5">
                <div className="rounded-lg border border-vg-line bg-vg-surface px-3 py-2.5 flex items-center justify-between text-xs">
                  <span className="text-vg-ink-muted font-medium">Pin</span>
                  <span className="font-mono font-bold text-vg-ink tabular-nums">
                    {selectedPin
                      ? `X ${Math.round(selectedPin.x * 100)}% · Y ${Math.round(selectedPin.y * 100)}%`
                      : "Not placed yet"}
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
            ) : (
              <div className="flex flex-col gap-2">
                {(view.options ?? []).map((option) => {
                  const isPending = pendingOptionId === option.id;
                  return (
                    <button
                      key={`${view.currentRound}-${option.id}`}
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => void handleChoicePick(option.id)}
                      className="h-11 w-full px-3.5 rounded-xl border border-vg-line bg-vg-surface hover:border-vg-accent hover:bg-vg-surface-alt text-left text-sm font-display font-bold text-vg-ink flex items-center justify-between gap-2 transition cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vg-accent"
                    >
                      <span className="truncate">{option.name}</span>
                      {isPending && (
                        <Loader2 className="h-4 w-4 animate-spin text-vg-ink-muted shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}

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
