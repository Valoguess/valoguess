"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { ZoomIn, ZoomOut, RotateCw, RefreshCw, Check, X, Move } from "lucide-react";
import { cn } from "@/lib/utils";

interface ImageCropModalProps {
  isOpen: boolean;
  onClose: () => void;
  imageFile: File | null;
  onApplyCrop: (croppedFile: File) => void;
}

export function ImageCropModal({
  isOpen,
  onClose,
  imageFile,
  onApplyCrop,
}: ImageCropModalProps) {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const panStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const imageRef = useRef<HTMLImageElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!imageFile) {
      setImageSrc(null);
      return;
    }

    const objectUrl = URL.createObjectURL(imageFile);
    setImageSrc(objectUrl);
    setZoom(1);
    setRotation(0);
    setPan({ x: 0, y: 0 });

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [imageFile]);

  const handlePointerDown = (e: React.PointerEvent) => {
    setIsDragging(true);
    dragStartRef.current = { x: e.clientX, y: e.clientY };
    panStartRef.current = { ...pan };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setPan({
      x: panStartRef.current.x + dx,
      y: panStartRef.current.y + dy,
    });
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    setIsDragging(false);
    try {
      (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
    }
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.1 : 0.1;
    setZoom((prev) => Math.min(4, Math.max(0.5, +(prev + delta).toFixed(2))));
  };

  const handleRotate = () => {
    setRotation((r) => (r + 90) % 360);
  };

  const handleReset = () => {
    setZoom(1);
    setRotation(0);
    setPan({ x: 0, y: 0 });
  };

  const handleConfirm = useCallback(() => {
    if (!imageRef.current || !containerRef.current) return;

    const img = imageRef.current;
    const container = containerRef.current;
    const containerRect = container.getBoundingClientRect();
    const containerSize = containerRect.width;

    const canvas = document.createElement("canvas");
    canvas.width = 500;
    canvas.height = 500;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const cropCircleDiameter = containerSize * 0.92;
    const outputScale = 500 / cropCircleDiameter;

    const naturalWidth = img.naturalWidth;
    const naturalHeight = img.naturalHeight;
    const containRatio = Math.min(containerSize / naturalWidth, containerSize / naturalHeight);
    const baseWidth = naturalWidth * containRatio;
    const baseHeight = naturalHeight * containRatio;

    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, 500, 500);

    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    const canvasCenterX = 250 + pan.x * outputScale;
    const canvasCenterY = 250 + pan.y * outputScale;
    ctx.translate(canvasCenterX, canvasCenterY);

    ctx.rotate((rotation * Math.PI) / 180);
    ctx.scale(zoom, zoom);

    const drawWidth = baseWidth * outputScale;
    const drawHeight = baseHeight * outputScale;
    ctx.drawImage(img, -drawWidth / 2, -drawHeight / 2, drawWidth, drawHeight);

    ctx.restore();

    const isPng = imageFile?.type === "image/png";
    const exportType = isPng ? "image/png" : "image/jpeg";
    const exportQuality = isPng ? undefined : 0.95;

    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const croppedFile = new File([blob], imageFile?.name || "avatar.jpg", {
          type: exportType,
          lastModified: Date.now(),
        });
        onApplyCrop(croppedFile);
        onClose();
      },
      exportType,
      exportQuality
    );
  }, [imageFile, onApplyCrop, onClose, pan, rotation, zoom]);

  if (!isOpen || !imageSrc) return null;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        showCloseButton={false}
        className="bg-vg-surface border border-vg-line max-w-md p-6 shadow-2xl backdrop-blur-2xl rounded-sm select-none"
      >
        <DialogTitle className="sr-only">Customize avatar</DialogTitle>
        <div className="absolute top-0 left-0 right-0 h-1 bg-vg-accent" />

        <div className="flex items-center justify-between pb-3 border-b border-vg-line">
          <div className="flex flex-col text-left">
            <span className="text-[10px] font-display uppercase tracking-widest text-vg-accent font-extrabold">
              CROP &amp; POSITION
            </span>
            <h3 className="font-valorant text-base tracking-wider text-vg-ink">
              CUSTOMIZE AVATAR
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-vg-surface-alt rounded-xs text-vg-ink-muted hover:text-vg-ink transition cursor-pointer"
            title="Cancel"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-col items-center gap-4 py-4">
          <div
            ref={containerRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onWheel={handleWheel}
            className={cn(
              "relative w-72 h-72 sm:w-80 sm:h-80 bg-black rounded-sm overflow-hidden border border-vg-line touch-none",
              isDragging ? "cursor-grabbing" : "cursor-grab"
            )}
          >
            {imageSrc && (
              <img
                ref={imageRef}
                src={imageSrc}
                alt="Source Crop"
                draggable={false}
                style={{
                  transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom}) rotate(${rotation}deg)`,
                  transformOrigin: "center center",
                }}
                className={cn(
                  "absolute inset-0 m-auto max-w-none max-h-none object-contain w-full h-full pointer-events-none",
                  isDragging ? "transition-none" : "transition-transform duration-100"
                )}
              />
            )}

            <div className="absolute inset-0 pointer-events-none">
              <svg className="w-full h-full" viewBox="0 0 100 100">
                <defs>
                  <mask id="cropMask">
                    <rect width="100" height="100" fill="white" />
                    <circle cx="50" cy="50" r="46" fill="black" />
                  </mask>
                </defs>
                <rect
                  width="100"
                  height="100"
                  fill="rgba(0, 0, 0, 0.65)"
                  mask="url(#cropMask)"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="46"
                  fill="none"
                  stroke="#E8454E"
                  strokeWidth="0.8"
                  strokeDasharray="3 3"
                />
              </svg>
            </div>

            <div className="absolute top-2 left-2 h-4 w-4 border-t-2 border-l-2 border-white/40 pointer-events-none" />
            <div className="absolute top-2 right-2 h-4 w-4 border-t-2 border-r-2 border-white/40 pointer-events-none" />
            <div className="absolute bottom-2 left-2 h-4 w-4 border-b-2 border-l-2 border-white/40 pointer-events-none" />
            <div className="absolute bottom-2 right-2 h-4 w-4 border-b-2 border-r-2 border-white/40 pointer-events-none" />

            <div className="absolute bottom-2 inset-x-0 flex justify-center pointer-events-none">
              <span className="text-[9px] font-mono bg-black/70 px-2 py-0.5 rounded-xs text-white/60 flex items-center gap-1 border border-white/10">
                <Move className="h-2.5 w-2.5" /> Drag to pan
              </span>
            </div>
          </div>

          <div className="w-full space-y-3 px-2">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.5, +(z - 0.2).toFixed(2)))}
                className="p-1 hover:bg-vg-surface-alt text-vg-ink-soft hover:text-vg-ink rounded-xs transition cursor-pointer"
                title="Zoom Out"
              >
                <ZoomOut className="h-4 w-4" />
              </button>

              <input
                type="range"
                min="0.5"
                max="4"
                step="0.05"
                value={zoom}
                onChange={(e) => setZoom(parseFloat(e.target.value))}
                className="flex-1 accent-vg-accent h-1.5 bg-vg-surface-alt rounded-lg cursor-pointer"
              />

              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(4, +(z + 0.2).toFixed(2)))}
                className="p-1 hover:bg-vg-surface-alt text-vg-ink-soft hover:text-vg-ink rounded-xs transition cursor-pointer"
                title="Zoom In"
              >
                <ZoomIn className="h-4 w-4" />
              </button>

              <span className="text-[10px] font-mono text-vg-ink-muted w-10 text-right">
                {zoom.toFixed(1)}x
              </span>
            </div>

            <div className="flex items-center justify-between text-xs text-vg-ink-muted pt-1">
              <button
                type="button"
                onClick={handleRotate}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xs bg-vg-surface-alt hover:bg-vg-canvas hover:text-vg-ink border border-vg-line transition cursor-pointer text-[10px] font-display font-bold uppercase tracking-wider"
              >
                <RotateCw className="h-3.5 w-3.5 text-vg-accent" />
                <span>ROTATE 90°</span>
              </button>

              <button
                type="button"
                onClick={handleReset}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xs bg-vg-surface-alt hover:bg-vg-canvas hover:text-vg-ink border border-vg-line transition cursor-pointer text-[10px] font-display font-bold uppercase tracking-wider"
              >
                <RefreshCw className="h-3.5 w-3.5 text-vg-ink-muted" />
                <span>RESET</span>
              </button>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 pt-3 border-t border-vg-line">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 px-4 bg-vg-surface-alt hover:bg-vg-canvas border border-vg-line text-vg-ink-soft hover:text-vg-ink font-display text-xs font-bold uppercase tracking-wider rounded-sm transition cursor-pointer"
          >
            CANCEL
          </button>

          <button
            type="button"
            onClick={handleConfirm}
            className="token-btn-red flex-1 py-2.5 px-4 font-display text-xs font-extrabold uppercase tracking-wider transition hover:brightness-105 cursor-pointer flex items-center justify-center gap-1.5 active:translate-y-0.5"
          >
            <Check className="h-4 w-4" />
            <span>APPLY &amp; SAVE</span>
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
