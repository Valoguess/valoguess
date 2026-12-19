"use client";

import { User, Shield, Lock } from "lucide-react";

interface DisplayNameFieldProps {
  isAnonymous: boolean;
  guestPrefix: string;
  displayNameSuffix: string;
  setDisplayNameSuffix: (val: string) => void;
  displayName: string;
  setDisplayName: (val: string) => void;
}

export function DisplayNameField({
  isAnonymous,
  guestPrefix,
  displayNameSuffix,
  setDisplayNameSuffix,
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
        {isAnonymous ? (
          <span className="text-[11px] text-vg-mint font-medium flex items-center gap-1 font-mono">
            <Shield className="h-3 w-3" /> Fixed Prefix
          </span>
        ) : (
          <span className="text-[11px] text-vg-ink-muted font-medium">
            Public • Not Unique
          </span>
        )}
      </div>

      {isAnonymous ? (
        <div className="space-y-2">
          <div className="relative flex items-center w-full h-12 bg-vg-canvas border border-vg-line rounded-xl overflow-hidden focus-within:border-[#FF4655] transition-colors">
            <div className="bg-vg-surface-alt px-3.5 h-full flex items-center gap-1.5 text-xs font-mono font-bold text-vg-ink border-r border-vg-line select-none shrink-0">
              <Lock className="h-3.5 w-3.5 text-vg-ink-muted" />
              <span>{guestPrefix}</span>
            </div>

            <input
              type="text"
              value={displayNameSuffix}
              onChange={(e) => setDisplayNameSuffix(e.target.value)}
              placeholder=" (add custom name, e.g. Ace)"
              maxLength={12}
              className="w-full h-full bg-transparent px-3 text-sm text-vg-ink placeholder:text-vg-ink-muted focus:outline-none font-sans"
            />
          </div>

          <div className="text-[11px] text-vg-ink-muted bg-vg-canvas/70 border border-vg-line p-2.5 rounded-lg">
            <span className="text-vg-ink-muted block mb-0.5">Preview of your display name:</span>
            <span className="font-mono text-vg-ink font-semibold text-xs">
              {guestPrefix}{displayNameSuffix || ""}
            </span>
          </div>
        </div>
      ) : (
        <div>
          <div className="relative">
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="e.g. TenZ or Ace Duelist"
              maxLength={30}
              className="w-full h-12 bg-vg-canvas border border-vg-line rounded-xl px-4 text-sm text-vg-ink placeholder:text-vg-ink-muted focus:outline-none focus:border-[#FF4655] transition-colors"
              required
            />
          </div>
          <p className="text-[11px] text-vg-ink-muted mt-1.5 leading-relaxed">
            Visible on scoreboards, party lists, and in-game chat. Can be changed anytime.
          </p>
        </div>
      )}
    </div>
  );
}
