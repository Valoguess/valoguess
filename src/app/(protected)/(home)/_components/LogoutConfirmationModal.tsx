"use client";

import { LogOut, Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

interface LogoutConfirmationModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  isAnonymous: boolean;
  isLoggingOut: boolean;
  onConfirmLogout: () => void;
}

export function LogoutConfirmationModal({
  isOpen,
  onOpenChange,
  isAnonymous,
  isLoggingOut,
  onConfirmLogout,
}: LogoutConfirmationModalProps) {
  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!isLoggingOut) {
          onOpenChange(open);
        }
      }}
    >
      <DialogContent
        showCloseButton={false}
        className="board-tray bg-vg-surface text-vg-ink w-[calc(100vw-2rem)] max-w-sm p-6 relative overflow-hidden"
      >
        <DialogTitle className="sr-only">Log out of ValoGuess</DialogTitle>
        <div className="absolute top-0 left-0 right-0 h-1 bg-vg-accent" />

        {isLoggingOut ? (
          <div className="flex flex-col items-center text-center space-y-4 py-3">
            <div className="tile-well h-12 w-12 border border-vg-accent/40 flex items-center justify-center text-vg-accent">
              <Loader2 className="h-6 w-6 animate-spin text-vg-accent" />
            </div>

            <div className="space-y-1">
              <h3 className="font-display text-base font-extrabold tracking-tight text-vg-ink">
                Signing Out...
              </h3>
              <p className="text-xs text-vg-ink-muted leading-relaxed max-w-[280px]">
                Closing active sessions and redirecting to login...
              </p>
            </div>

            <div className="w-full bg-vg-well h-1.5 overflow-hidden rounded-full mt-2">
              <div className="h-full bg-vg-accent animate-pulse w-full" />
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center text-center space-y-4 pt-1">
            <div className="tile-well h-12 w-12 border border-vg-accent/40 flex items-center justify-center text-vg-accent">
              <LogOut className="h-6 w-6" />
            </div>

            <h3 className="font-display text-lg font-extrabold tracking-tight text-vg-ink">
              Log Out of ValoGuess?
            </h3>

            <p className="text-xs text-vg-ink-muted leading-relaxed max-w-[280px]">
              {isAnonymous
                ? "You are using a guest session. Logging out will clear your local guest session and return you to the sign-in screen."
                : "Are you sure you want to log out? You will need to sign in again to access parties, match history, and saved stats."}
            </p>

            <div className="flex items-center gap-2.5 w-full pt-2">
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                className="token-btn-surface flex-1 py-2.5 px-4 font-display text-xs font-extrabold uppercase tracking-wider transition hover:brightness-105 cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={onConfirmLogout}
                className="token-btn-red flex-1 py-2.5 px-4 font-display text-xs font-extrabold uppercase tracking-wider transition hover:brightness-105 cursor-pointer flex items-center justify-center gap-1.5"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Log Out</span>
              </button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
