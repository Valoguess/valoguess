"use client";

import Link from "next/link";
import { Lock, Link2 } from "lucide-react";

interface GuestLockedViewProps {
  isCollapsed: boolean;
  onExpand: () => void;
}

export function GuestLockedView({
  isCollapsed,
  onExpand,
}: GuestLockedViewProps) {
  if (isCollapsed) {
    return (
      <div
        onClick={onExpand}
        className="flex flex-col items-center gap-1.5 py-4 cursor-pointer hover:scale-105 transition"
        title="Sign in to unlock friends"
      >
        <div className="tile-well h-9 w-9 border border-vg-line flex items-center justify-center text-vg-ink-muted">
          <Lock className="h-4 w-4" />
        </div>
        <span className="text-[10px] font-display font-bold uppercase tracking-wider text-vg-ink-muted text-center">
          Locked
        </span>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col items-center justify-center p-4 text-center space-y-4 my-auto">
      <div className="tile-well h-12 w-12 border border-vg-line flex items-center justify-center text-vg-ink-muted">
        <Lock className="h-5 w-5" />
      </div>

      <div className="space-y-1.5">
        <h3 className="font-display text-base font-extrabold tracking-tight text-vg-ink">
          Friends Optional
        </h3>
        <p className="text-xs text-vg-ink-muted leading-relaxed max-w-[230px] font-body">
          Share your party code or invite link to play with anyone. Sign in with Google only if you want a saved friends list.
        </p>
      </div>

      <div className="w-full pt-1">
        <Link
          href="/login"
          className="token-btn-surface w-full py-2.5 px-4 font-display text-xs font-extrabold uppercase tracking-wider transition hover:brightness-105 flex items-center justify-center gap-2 cursor-pointer"
        >
          <Link2 className="h-3.5 w-3.5 text-vg-accent" />
          <span>Sign In to Unlock</span>
        </Link>
      </div>
    </div>
  );
}
