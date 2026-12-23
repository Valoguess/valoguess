"use client";

import { User } from "lucide-react";

interface DisplayNameFieldProps {
  isAnonymous: boolean;
  displayName: string;
  setDisplayName: (val: string) => void;
}

export function DisplayNameField({
  isAnonymous,
  displayName,
  setDisplayName,
}: DisplayNameFieldProps) {
  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <label className="text-xs font-semibold uppercase tracking-wider text-vg-ink-soft flex items-center gap-1.5">
          <User className="h-3.5 w-3.5 text-vg-ink-muted" />
          Display Name
        </label>
        <span className="text-[11px] text-vg-ink-muted font-medium">
          {isAnonymous ? "Guest · Any name" : "Public · Not Unique"}
        </span>
      </div>

      <div>
        <div className="relative">
          <input
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="e.g. TenZ or Ace Duelist"
            maxLength={30}
            className="w-full h-12 bg-vg-canvas border border-vg-line rounded-xl px-4 text-sm text-vg-ink placeholder:text-vg-ink-muted focus:outline-none focus:border-vg-accent transition-colors"
            required
          />
        </div>
        <p className="text-[11px] text-vg-ink-muted mt-1.5 leading-relaxed">
          Visible on scoreboards, party lists, and in-game chat. Can be changed anytime.
        </p>
      </div>
    </div>
  );
}
