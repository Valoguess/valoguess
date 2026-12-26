"use client";

import { useEffect, useState } from "react";
import { Calendar, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { AdminDatePreset, AdminDateRangeQuery } from "@/actions/admin";

interface AdminDateRangeBarProps {
  value: AdminDateRangeQuery;
  isLoading?: boolean;
  onChange: (next: AdminDateRangeQuery) => void;
}

const PRESET_OPTIONS: Array<{ id: AdminDatePreset; label: string }> = [
  { id: "lifetime", label: "Lifetime" },
  { id: "1d", label: "24h" },
  { id: "7d", label: "7d" },
  { id: "30d", label: "30d" },
  { id: "custom", label: "Custom" },
];

export function AdminDateRangeBar({
  value,
  isLoading = false,
  onChange,
}: AdminDateRangeBarProps) {
  const [fromInput, setFromInput] = useState(value.from ?? "");
  const [toInput, setToInput] = useState(value.to ?? "");

  useEffect(() => {
    setFromInput(value.from ?? "");
    setToInput(value.to ?? "");
  }, [value.from, value.to]);

  const handlePresetClick = (preset: AdminDatePreset) => {
    if (preset === "custom") {
      onChange({
        preset: "custom",
        from: fromInput || undefined,
        to: toInput || undefined,
      });
      return;
    }
    onChange({ preset });
  };

  const handleApplyCustom = (e: React.FormEvent) => {
    e.preventDefault();
    onChange({
      preset: "custom",
      from: fromInput || undefined,
      to: toInput || undefined,
    });
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="inline-flex items-center gap-1 tile-well p-1 border border-vg-line">
        <Calendar className="h-3.5 w-3.5 text-vg-ink-muted mx-1.5 shrink-0" />
        {PRESET_OPTIONS.map((option) => (
          <button
            key={option.id}
            type="button"
            onClick={() => handlePresetClick(option.id)}
            className={cn(
              "px-2.5 py-1 rounded-md text-[11px] font-display font-bold uppercase tracking-wider transition cursor-pointer whitespace-nowrap",
              value.preset === option.id
                ? "bg-vg-surface text-vg-ink border border-vg-line-strong shadow-xs"
                : "text-vg-ink-muted hover:text-vg-ink border border-transparent",
            )}
          >
            {option.label}
          </button>
        ))}
      </div>

      {value.preset === "custom" && (
        <form
          onSubmit={handleApplyCustom}
          className="inline-flex flex-wrap items-center gap-1.5"
        >
          <input
            type="date"
            aria-label="From date"
            value={fromInput}
            onChange={(e) => setFromInput(e.target.value)}
            className="h-8 px-2 rounded-lg bg-vg-well border border-vg-line text-xs font-mono text-vg-ink outline-none focus:border-vg-accent"
          />
          <span className="text-xs text-vg-ink-muted">to</span>
          <input
            type="date"
            aria-label="To date"
            value={toInput}
            onChange={(e) => setToInput(e.target.value)}
            className="h-8 px-2 rounded-lg bg-vg-well border border-vg-line text-xs font-mono text-vg-ink outline-none focus:border-vg-accent"
          />
          <button
            type="submit"
            disabled={isLoading}
            className="h-8 px-3 token-btn-red text-[11px] font-display font-extrabold uppercase tracking-wider cursor-pointer disabled:opacity-50"
          >
            Apply
          </button>
        </form>
      )}

      {isLoading && (
        <Loader2 className="h-3.5 w-3.5 text-vg-accent animate-spin shrink-0" />
      )}
    </div>
  );
}
