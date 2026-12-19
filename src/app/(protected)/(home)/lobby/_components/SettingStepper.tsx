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
    red: "text-[#FF4655] border-[#FF4655]/30 bg-[#FF4655]/10",
    violet: "text-[#6D5CE7] border-[#6D5CE7]/30 bg-[#6D5CE7]/10",
    mint: "text-[#0D947A] border-[#0D947A]/30 bg-[#0D947A]/10",
  }[accent];

  const presetActiveStyles = {
    red: "bg-[#FF4655] text-white border-[#0F1923]",
    violet: "bg-[#6D5CE7] text-white border-[#0F1923]",
    mint: "bg-[#0D947A] text-white border-[#0F1923]",
  }[accent];

  return (
    <div className="flex flex-col bg-white border-2 border-[#0F1923]/15 rounded-xs p-3.5 gap-2.5">
      <div className="flex items-start gap-2.5">
        <div className={cn("p-1.5 rounded-xs border shrink-0 mt-0.5", accentBadgeStyles)}>
          {icon}
        </div>
        <div className="flex flex-col min-w-0">
          <span className="font-valorant text-xs font-bold tracking-wider text-[#0F1923] uppercase">
            {label}
          </span>
          <span className="text-xs text-[#4F6070] font-body">
            {description}
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between px-3 py-1.5 bg-[#ECE8E1] border border-[#0F1923]/15 rounded-xs">
        <button
          type="button"
          onClick={handleDecrement}
          disabled={!canDecrement}
          className="h-8 w-8 rounded-xs border-2 border-[#0F1923]/20 bg-white hover:border-[#0F1923] text-[#0F1923] transition disabled:opacity-30 flex items-center justify-center font-bold text-base cursor-pointer disabled:cursor-not-allowed active:scale-95"
          aria-label={`Decrease ${label}`}
        >
          -
        </button>

        <div className="flex flex-col items-center">
          <span className="font-valorant text-2xl font-extrabold text-[#0F1923] leading-none tabular-nums">
            {formatValue(value)}
          </span>
          {unitLabel && (
            <span className="text-xs text-[#4F6070] font-mono font-bold tracking-widest uppercase mt-0.5">
              {value === -1 ? "Unlimited" : unitLabel}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleIncrement}
          disabled={!canIncrement}
          className="h-8 w-8 rounded-xs border-2 border-[#0F1923]/20 bg-white hover:border-[#0F1923] text-[#0F1923] transition disabled:opacity-30 flex items-center justify-center font-bold text-base cursor-pointer disabled:cursor-not-allowed active:scale-95"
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
                "py-1.5 rounded-xs text-xs font-mono font-bold tracking-wider transition border-2 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 active:scale-95",
                isActive
                  ? presetActiveStyles
                  : "bg-white border-[#0F1923]/15 text-[#324150] hover:border-[#0F1923] hover:text-[#0F1923]",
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
