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
  Shield,
  Swords,
  Trophy,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { toast } from "sonner";
import {
  getMapCalloutsAction,
  startNewMapCalloutsAction,
  submitMapCalloutsAnswerAction,
} from "@/actions/soloEndless";
import { getEndlessComboMultiplier } from "@/lib/solo/combo";
import {
  INITIAL_MAP_VIEWPORT,
  MAP_ZOOM_STEP,
  MAX_MAP_ZOOM,
  MIN_MAP_ZOOM,
  type MapSideView,
  type MapViewportState,
  clampViewportPan,
  getMapRotationDeg,
  getWheelZoomDelta,
  mapToRotated,
  viewportToMapCoords,
  zoomViewportAtPoint,
} from "@/lib/solo/mapViewTransform";
import type {
  MapCalloutGuessReveal,
  MapCalloutsPublicView,
} from "@/lib/solo/types";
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

function SideViewToggle({
  sideView,
  onChange,
}: {
  sideView: MapSideView;
  onChange: (next: MapSideView) => void;
}) {
  return (
    <div
      className="inline-flex p-0.5 rounded-lg bg-vg-well border border-vg-line gap-0.5 shrink-0"
      role="group"
      aria-label="Map side orientation"
    >
      <button
        type="button"
        onClick={() => onChange("attack")}
        aria-pressed={sideView === "attack"}
        className={cn(
          "px-2 py-1 rounded-md text-[11px] font-display font-extrabold inline-flex items-center gap-1 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vg-accent",
          sideView === "attack"
            ? "bg-vg-surface text-vg-accent shadow-xs"
            : "text-vg-ink-muted hover:text-vg-ink",
        )}
      >
        <Swords className="h-3 w-3" />
        <span>Attack</span>
      </button>
      <button
        type="button"
        onClick={() => onChange("defend")}
        aria-pressed={sideView === "defend"}
        className={cn(
          "px-2 py-1 rounded-md text-[11px] font-display font-extrabold inline-flex items-center gap-1 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vg-accent",
          sideView === "defend"
            ? "bg-vg-surface text-vg-defense shadow-xs"
            : "text-vg-ink-muted hover:text-vg-ink",
        )}
      >
        <Shield className="h-3 w-3" />
        <span>Defend</span>
      </button>
    </div>
  );
}

function InteractiveTacticalMap({
  mapId,
  mapName,
  minimapPath,
  hasAssetPlaceholder,
  sideView,
  viewport,
  onViewportChange,
  interactive = false,
  selectedPin = null,
  onSelectPin,
  reveal = null,
  compact = false,
}: {
  mapId: string;
  mapName: string;
  minimapPath: string;
  hasAssetPlaceholder: boolean;
  sideView: MapSideView;
  viewport: MapViewportState;
  onViewportChange?: React.Dispatch<React.SetStateAction<MapViewportState>>;
  interactive?: boolean;
  selectedPin?: { x: number; y: number } | null;
  onSelectPin?: (pin: { x: number; y: number }) => void;
  reveal?: MapCalloutGuessReveal | null;
  compact?: boolean;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{
    pointerId: number;
    startClientX: number;
    startClientY: number;
    startTx: number;
    startTy: number;
    moved: boolean;
  } | null>(null);

  useEffect(() => {
    setImgFailed(false);
  }, [minimapPath]);

  const activeViewport = compact ? INITIAL_MAP_VIEWPORT : viewport;
  const rotationDeg = getMapRotationDeg(mapId, sideView);
  const showPlaceholder = hasAssetPlaceholder || imgFailed;

  useEffect(() => {
    if (compact || !onViewportChange) return;
    const el = containerRef.current;
    if (!el) return;

    const handleWheel = (event: WheelEvent) => {
      event.preventDefault();
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const vx = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
      const vy = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
      const delta = getWheelZoomDelta(event.deltaY);
      if (delta === 0) return;
      onViewportChange((prev) =>
        zoomViewportAtPoint(prev, prev.zoom + delta, vx, vy),
      );
    };

    el.addEventListener("wheel", handleWheel, { passive: false });
    return () => el.removeEventListener("wheel", handleWheel);
  }, [compact, onViewportChange]);

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (compact || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      pointerId: event.pointerId,
      startClientX: event.clientX,
      startClientY: event.clientY,
      startTx: activeViewport.tx,
      startTy: activeViewport.ty,
      moved: false,
    };
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId || compact || !onViewportChange) {
      return;
    }
    const dx = event.clientX - drag.startClientX;
    const dy = event.clientY - drag.startClientY;
    if (!drag.moved && Math.hypot(dx, dy) >= 5) {
      drag.moved = true;
      if (activeViewport.zoom > 1) {
        setIsDragging(true);
      }
    }
    if (drag.moved && activeViewport.zoom > 1) {
      const rect = event.currentTarget.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const rawTx = drag.startTx + dx / rect.width;
      const rawTy = drag.startTy + dy / rect.height;
      const clamped = clampViewportPan(rawTx, rawTy, activeViewport.zoom);
      onViewportChange((prev) => ({
        zoom: prev.zoom,
        tx: clamped.tx,
        ty: clamped.ty,
      }));
    }
  };

  const endPointer = (
    event: React.PointerEvent<HTMLDivElement>,
    allowPlacePin: boolean,
  ) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    dragRef.current = null;
    setIsDragging(false);

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }

    if (allowPlacePin && !drag.moved && interactive && onSelectPin) {
      const rect = event.currentTarget.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const vx = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
      const vy = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
      onSelectPin(viewportToMapCoords(vx, vy, activeViewport, rotationDeg));
    }
  };

  const invZoom = 1 / activeViewport.zoom;
  const guessPos = reveal
    ? mapToRotated(reveal.guessX, reveal.guessY, rotationDeg)
    : null;
  const targetPos = reveal
    ? mapToRotated(reveal.targetX, reveal.targetY, rotationDeg)
    : null;
  const selectedPos = selectedPin
    ? mapToRotated(selectedPin.x, selectedPin.y, rotationDeg)
    : null;

  const stopControlPropagation = (
    event: React.PointerEvent | React.MouseEvent,
  ) => {
    event.stopPropagation();
  };

  return (
    <div
      ref={containerRef}
      className={cn(
        "relative aspect-square w-full mx-auto rounded-xl overflow-hidden bg-[#1D1E20] border border-vg-line shadow-[inset_0_0_0_1px_rgba(255,255,255,0.04)]",
        compact ? "max-w-[260px]" : "max-w-[520px] touch-none",
      )}
    >
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={(event) => endPointer(event, true)}
        onPointerCancel={(event) => endPointer(event, false)}
        role={interactive ? "button" : undefined}
        tabIndex={interactive ? 0 : undefined}
        aria-label={
          interactive
            ? `Click on ${mapName} minimap to place your pin`
            : `${mapName} minimap`
        }
        className={cn(
          "relative h-full w-full",
          compact
            ? "cursor-default"
            : isDragging
              ? "cursor-grabbing"
              : interactive
                ? "cursor-crosshair"
                : activeViewport.zoom > 1
                  ? "cursor-grab"
                  : "cursor-default",
        )}
      >
        <div
          className="absolute inset-0 will-change-transform"
          style={{
            transformOrigin: "0 0",
            transform: `translate3d(${activeViewport.tx * 100}%, ${activeViewport.ty * 100}%, 0) scale(${activeViewport.zoom})`,
          }}
        >
          {showPlaceholder ? (
            <MinimapPlaceholder mapName={mapName} />
          ) : (
            <img
              src={withAssetVersion(minimapPath)}
              alt={`${mapName} minimap`}
              loading="eager"
              fetchPriority="high"
              draggable={false}
              className="h-full w-full object-contain select-none pointer-events-none transition-transform duration-200"
              style={{ transform: `rotate(${rotationDeg}deg)` }}
              onError={() => setImgFailed(true)}
            />
          )}

          {reveal && guessPos && targetPos && (
            <svg
              viewBox="0 0 100 100"
              className="absolute inset-0 h-full w-full pointer-events-none"
              aria-hidden="true"
            >
              <circle
                cx={targetPos.x * 100}
                cy={targetPos.y * 100}
                r={reveal.threshold * 100}
                fill="rgba(20, 117, 85, 0.14)"
                stroke="rgba(52, 211, 153, 0.65)"
                strokeWidth={0.55 * invZoom}
                strokeDasharray={`${1.8 * invZoom} ${1.2 * invZoom}`}
              />
              <line
                x1={guessPos.x * 100}
                y1={guessPos.y * 100}
                x2={targetPos.x * 100}
                y2={targetPos.y * 100}
                stroke="rgba(15, 17, 19, 0.88)"
                strokeWidth={1.25 * invZoom}
                strokeLinecap="round"
              />
              <line
                x1={guessPos.x * 100}
                y1={guessPos.y * 100}
                x2={targetPos.x * 100}
                y2={targetPos.y * 100}
                stroke="#FAF7F0"
                strokeWidth={0.68 * invZoom}
                strokeDasharray={`${1.8 * invZoom} ${1.3 * invZoom}`}
                strokeLinecap="round"
              />
            </svg>
          )}

          {reveal && targetPos && (
            <div
              className="absolute pointer-events-none"
              style={{
                left: `${targetPos.x * 100}%`,
                top: `${targetPos.y * 100}%`,
                transform: `translate(-50%, -50%) scale(${invZoom})`,
              }}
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
          )}

          {reveal && guessPos && (
            <div
              className="absolute pointer-events-none"
              style={{
                left: `${guessPos.x * 100}%`,
                top: `${guessPos.y * 100}%`,
                transform: `translate(-50%, -50%) scale(${invZoom})`,
              }}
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
          )}

          {!reveal && selectedPos && (
            <div
              className="absolute pointer-events-none"
              style={{
                left: `${selectedPos.x * 100}%`,
                top: `${selectedPos.y * 100}%`,
                transform: `translate(-50%, -50%) scale(${invZoom})`,
              }}
            >
              <span className="relative flex h-7 w-7 items-center justify-center rounded-full bg-vg-accent text-[#FAF7F0] border-2 border-[#FAF7F0] shadow-[0_2px_8px_rgba(0,0,0,0.5)]">
                <Crosshair className="h-4 w-4" />
              </span>
            </div>
          )}
        </div>
      </div>

      {!compact && activeViewport.zoom > 1 && (
        <div
          className="absolute bottom-2.5 left-2.5 pointer-events-none px-2 py-0.5 rounded-md bg-[#111315]/88 border border-[#FAF7F0]/25 text-[#FAF7F0] font-mono text-[11px] font-black tabular-nums shadow-md"
        >
          {activeViewport.zoom.toFixed(1)}x
        </div>
      )}

      {!compact && onViewportChange && (
        <div
          onPointerDown={stopControlPropagation}
          onClick={stopControlPropagation}
          className="absolute bottom-2.5 right-2.5 flex flex-col gap-1 z-10"
        >
          <button
            type="button"
            disabled={activeViewport.zoom >= MAX_MAP_ZOOM}
            onClick={() =>
              onViewportChange((prev) =>
                zoomViewportAtPoint(prev, prev.zoom + MAP_ZOOM_STEP, 0.5, 0.5),
              )
            }
            aria-label="Zoom in map"
            className="h-8 w-8 rounded-lg bg-[#111315]/90 hover:bg-[#1D1E20] border border-[#FAF7F0]/25 text-[#FAF7F0] flex items-center justify-center transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shadow-md"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          <button
            type="button"
            disabled={activeViewport.zoom <= MIN_MAP_ZOOM}
            onClick={() =>
              onViewportChange((prev) =>
                zoomViewportAtPoint(prev, prev.zoom - MAP_ZOOM_STEP, 0.5, 0.5),
              )
            }
            aria-label="Zoom out map"
            className="h-8 w-8 rounded-lg bg-[#111315]/90 hover:bg-[#1D1E20] border border-[#FAF7F0]/25 text-[#FAF7F0] flex items-center justify-center transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shadow-md"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          {activeViewport.zoom > 1 && (
            <button
              type="button"
              onClick={() => onViewportChange(INITIAL_MAP_VIEWPORT)}
              aria-label="Reset map zoom"
              className="h-8 w-8 rounded-lg bg-[#111315]/90 hover:bg-[#1D1E20] border border-[#FAF7F0]/25 text-vg-brass flex items-center justify-center transition cursor-pointer shadow-md"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}

interface MapCalloutsClientProps {
  initialData?: MapCalloutsPublicView;
  initialError?: string;
}

export function MapCalloutsClient({
  initialData,
  initialError,
}: MapCalloutsClientProps = {}) {
  const hasInitialState = initialData !== undefined || initialError !== undefined;
  const [view, setView] = useState<MapCalloutsPublicView | null>(
    initialData ?? null,
  );
  const [reveal, setReveal] = useState<MapCalloutGuessReveal | null>(null);
  const [isLoading, setIsLoading] = useState(!hasInitialState);
  const [error, setError] = useState<string | null>(initialError ?? null);
  const [selectedPin, setSelectedPin] = useState<{ x: number; y: number } | null>(
    null,
  );
  const [sideView, setSideView] = useState<MapSideView>("attack");
  const [viewport, setViewport] = useState<MapViewportState>(INITIAL_MAP_VIEWPORT);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRestarting, setIsRestarting] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);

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
    setViewport(INITIAL_MAP_VIEWPORT);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    if (hasInitialState) return;
    void loadRun();
  }, [hasInitialState, loadRun]);

  useEffect(() => {
    if (!reveal || !view?.minimapPath || view.minimapPath === reveal.minimapPath) {
      return;
    }
    const img = new window.Image();
    img.src = withAssetVersion(view.minimapPath);
  }, [reveal, view?.minimapPath]);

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
      setViewport(INITIAL_MAP_VIEWPORT);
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
    setViewport(INITIAL_MAP_VIEWPORT);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const tag = document.activeElement?.tagName;
      if (
        tag === "BUTTON" ||
        tag === "A" ||
        tag === "INPUT" ||
        tag === "TEXTAREA"
      ) {
        return;
      }

      if (event.key === "r" || event.key === "R") {
        event.preventDefault();
        setSideView((prev) => (prev === "attack" ? "defend" : "attack"));
        return;
      }

      if (event.key === "+" || event.key === "=") {
        event.preventDefault();
        setViewport((prev) =>
          zoomViewportAtPoint(prev, prev.zoom + MAP_ZOOM_STEP, 0.5, 0.5),
        );
        return;
      }

      if (event.key === "-") {
        event.preventDefault();
        setViewport((prev) =>
          zoomViewportAtPoint(prev, prev.zoom - MAP_ZOOM_STEP, 0.5, 0.5),
        );
        return;
      }

      if (event.key === "0") {
        event.preventDefault();
        setViewport(INITIAL_MAP_VIEWPORT);
        return;
      }

      if (event.key !== " " && event.key !== "Enter") return;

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
    setViewport(INITIAL_MAP_VIEWPORT);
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
              <InteractiveTacticalMap
                mapId={view.lastGuess.mapId}
                mapName={view.lastGuess.mapName}
                minimapPath={view.lastGuess.minimapPath}
                hasAssetPlaceholder={view.lastGuess.hasAssetPlaceholder}
                sideView={sideView}
                viewport={INITIAL_MAP_VIEWPORT}
                reveal={view.lastGuess}
                compact
              />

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
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-display text-sm sm:text-base font-black text-vg-ink truncate">
                  {activeReveal.mapName}
                </span>
                <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-full bg-vg-well border border-vg-line text-vg-ink-soft shrink-0 tabular-nums">
                  {activeReveal.metersOff <= 3
                    ? "0.0m · Bullseye"
                    : `${activeReveal.metersOff.toFixed(1)}m off`}
                </span>
              </div>

              <SideViewToggle sideView={sideView} onChange={setSideView} />
            </div>

            <InteractiveTacticalMap
              mapId={activeReveal.mapId}
              mapName={activeReveal.mapName}
              minimapPath={activeReveal.minimapPath}
              hasAssetPlaceholder={activeReveal.hasAssetPlaceholder}
              sideView={sideView}
              viewport={viewport}
              onViewportChange={setViewport}
              reveal={activeReveal}
            />
          </div>

          <div className="tile-well p-4 border border-vg-line flex flex-col gap-4 lg:mt-10">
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
              Space/Enter next · Scroll zoom · R flip
            </p>
          </div>
        </section>
      ) : (
        <section className="board-tray p-3.5 sm:p-5 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-4 items-start">
          <div className="flex flex-col gap-2.5 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-display text-sm sm:text-base font-black text-vg-ink truncate">
                  {view.mapName}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-vg-well border border-vg-line text-[10px] font-display font-bold text-vg-ink-muted shrink-0">
                  Up to {view.maxRoundPoints.toLocaleString()} pts
                </span>
              </div>

              <SideViewToggle sideView={sideView} onChange={setSideView} />
            </div>

            <InteractiveTacticalMap
              mapId={view.mapId}
              mapName={view.mapName}
              minimapPath={view.minimapPath}
              hasAssetPlaceholder={view.hasAssetPlaceholder}
              sideView={sideView}
              viewport={viewport}
              onViewportChange={setViewport}
              interactive={!isSubmitting}
              selectedPin={selectedPin}
              onSelectPin={setSelectedPin}
            />
          </div>

          <div className="tile-well p-4 border border-vg-line flex flex-col gap-3.5 lg:mt-10">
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

            <p className="text-[11px] font-medium text-vg-ink-muted text-center">
              Scroll to zoom · Drag to pan · R to flip
            </p>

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
