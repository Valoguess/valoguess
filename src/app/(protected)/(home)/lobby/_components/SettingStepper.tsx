"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface SettingStepperProps {
  icon: React.ReactNode;
  label: string;
  description: string;
  value: number;
  options: number[];
  presets: number[];
  disabled?: boolean;
  formatValue?: (val: number) => string;
  formatPreset?: (val: number) => string;
  unitLabel?: string;
  accent?: "red" | "violet" | "mint";
  onChange: (val: number) => void;
}

export function SettingStepper({
  icon,
  label,
  description,
  value,
  options,
  presets,
  disabled = false,
  formatValue = (v) => (v === -1 ? "∞" : `${v}`),
  formatPreset = (v) => (v === -1 ? "∞" : `${v}`),
  unitLabel,
  accent = "red",
  onChange,
}: SettingStepperProps) {
  const currentIndex = options.indexOf(value);
  const canDecrement = !disabled && currentIndex > 0;
  const canIncrement = !disabled && (currentIndex === -1 || currentIndex < options.length - 1);

  const handleDecrement = () => {
    if (!canDecrement) return;
    if (currentIndex > 0) {
      onChange(options[currentIndex - 1]);
    } else if (currentIndex === -1) {
      onChange(options[options.length - 2] ?? options[0]);
    }
  };

  const handleIncrement = () => {
    if (!canIncrement) return;
    if (currentIndex >= 0 && currentIndex < options.length - 1) {
      onChange(options[currentIndex + 1]);
    } else if (currentIndex === -1) {
      onChange(options[options.length - 1]);
    }
  };

  const accentBadgeStyles = {
    red: "text-vg-accent border-vg-accent/30 bg-vg-accent/10",
    violet: "text-[#7D6FD6] border-[#7D6FD6]/30 bg-[#7D6FD6]/10",
    mint: "text-vg-mint border-vg-mint/30 bg-vg-mint-bg",
  }[accent];

  const presetActiveStyles = {
    red: "bg-vg-accent text-[#FAF7F0] border-vg-accent",
    violet: "bg-[#7D6FD6] text-[#FAF7F0] border-[#7D6FD6]",
    mint: "bg-[#147555] text-[#FAF7F0] border-[#147555]",
  }[accent];

  return (
    <div className="flex flex-col bg-vg-surface border border-vg-line rounded-xl p-3.5 gap-2.5">
      <div className="flex items-start gap-2.5">
        <div className={cn("p-1.5 rounded-md border shrink-0 mt-0.5", accentBadgeStyles)}>
          {icon}
        </div>
        <div className="flex flex-col min-w-0">
          <span className="font-display text-xs font-extrabold tracking-wider text-vg-ink uppercase">
            {label}
          </span>
          <span className="text-xs text-vg-ink-muted font-body">
            {description}
          </span>
        </div>
      </div>

      <div className="tile-well flex items-center justify-between px-3 py-1.5 border border-vg-line">
        <button
          type="button"
          onClick={handleDecrement}
          disabled={!canDecrement}
          className="token-btn-surface h-8 w-8 transition disabled:opacity-30 flex items-center justify-center font-bold text-base cursor-pointer disabled:cursor-not-allowed active:translate-y-0.5"
          aria-label={`Decrease ${label}`}
        >
          -
        </button>

        <div className="flex flex-col items-center">
          <span className="font-mono text-2xl font-bold text-vg-ink leading-none tabular-nums">
            {formatValue(value)}
          </span>
          {unitLabel && (
            <span className="text-[10px] text-vg-ink-muted font-display font-bold tracking-widest uppercase mt-0.5">
              {value === -1 ? "Unlimited" : unitLabel}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleIncrement}
          disabled={!canIncrement}
          className="token-btn-surface h-8 w-8 transition disabled:opacity-30 flex items-center justify-center font-bold text-base cursor-pointer disabled:cursor-not-allowed active:translate-y-0.5"
          aria-label={`Increase ${label}`}
        >
          +
        </button>
      </div>

      <div className="grid grid-cols-4 gap-1.5">
        {presets.map((preset) => {
          const isActive = value === preset;
          return (
            <button
              key={preset}
              type="button"
              onClick={() => !disabled && onChange(preset)}
              disabled={disabled}
              className={cn(
                "py-1.5 rounded-lg text-xs font-mono font-bold tracking-wider transition border cursor-pointer disabled:cursor-not-allowed disabled:opacity-50",
                isActive
                  ? presetActiveStyles
                  : "bg-vg-canvas border-vg-line text-vg-ink-soft hover:border-vg-line-strong hover:text-vg-ink",
              )}
            >
              {formatPreset(preset)}
            </button>
          );
        })}
      </div>
    </div>
  );
}
