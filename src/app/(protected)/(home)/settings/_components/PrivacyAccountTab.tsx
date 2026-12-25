"use client";

import Link from "next/link";
import { Link2, AlertTriangle, LogOut } from "lucide-react";
import { PlayerBanner } from "@/consts";

interface PrivacyAccountTabProps {
  currentBanner?: PlayerBanner;
  name?: string;
  username?: string;
  isAnonymous: boolean;
  userEmail?: string | null;
  onRequestLogout?: () => void;
}

export function PrivacyAccountTab({
  isAnonymous,
  userEmail,
  onRequestLogout,
}: PrivacyAccountTabProps) {
  return (
    <div className="space-y-5 text-left">
      <div className="board-tray p-5 sm:p-6 space-y-4">
        <span className="font-display font-extrabold text-xs sm:text-sm tracking-wider text-vg-ink flex items-center gap-2 uppercase">
          <Link2 className="h-4 w-4 text-vg-accent" /> Account Status
        </span>

        {isAnonymous ? (
          <div className="p-4 rounded-lg bg-vg-accent/10 border border-vg-accent/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-display font-bold text-vg-accent uppercase tracking-wider">
                <AlertTriangle className="h-3.5 w-3.5" /> Guest Account
              </div>
              <p className="text-xs text-vg-ink-soft font-body leading-relaxed">
                You are on a guest account. Sign in with Google to save your match history and customize your username.
              </p>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
              {onRequestLogout && (
                <button
                  type="button"
                  onClick={onRequestLogout}
                  className="token-btn-surface py-2.5 px-4 font-display font-extrabold text-xs tracking-wider uppercase transition hover:brightness-105 cursor-pointer flex items-center gap-1.5"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Log Out</span>
                </button>
              )}

              <Link
                href="/login"
                className="token-btn-red py-2.5 px-4 font-display font-extrabold text-xs tracking-wider uppercase transition hover:brightness-105 cursor-pointer"
              >
                Sign In
              </Link>
            </div>
          </div>
        ) : (
          <div className="p-4 rounded-lg bg-vg-mint-bg border border-vg-mint/35 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <span className="text-xs font-display font-bold text-vg-mint uppercase tracking-wider block">
                Signed In
              </span>
              <span className="text-xs text-vg-ink-soft font-body">
                {userEmail || "Google Account"}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-[11px] font-display font-bold text-vg-mint border border-vg-mint/40 bg-vg-surface px-2.5 py-0.5 rounded-full">
                Active
              </span>

              {onRequestLogout && (
                <button
                  type="button"
                  onClick={onRequestLogout}
                  className="token-btn-surface py-1.5 px-3 font-display font-extrabold text-xs tracking-wider uppercase transition hover:text-vg-accent cursor-pointer flex items-center gap-1.5"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Log Out</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="board-tray p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="font-display font-extrabold text-xs sm:text-sm tracking-wider text-vg-ink flex items-center gap-2 uppercase">
              <LogOut className="h-4 w-4 text-vg-accent" /> Sign Out
            </span>
            <p className="text-xs text-vg-ink-muted max-w-xl leading-relaxed font-body">
              Sign out of your account on this device.
            </p>
          </div>

          <button
            type="button"
            onClick={onRequestLogout}
            className="token-btn-surface py-2.5 px-5 text-vg-accent border-vg-accent/40 hover:border-vg-accent font-display font-extrabold text-xs tracking-wider uppercase transition cursor-pointer flex items-center justify-center gap-2 shrink-0"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </div>
  );
}
