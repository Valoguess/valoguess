"use client";

import { LogOut, Loader2 } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";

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
        className="bg-vg-canvas border-2 border-vg-line-strong text-vg-ink w-[calc(100vw-2rem)] max-w-sm p-6 shadow-2xl rounded-xs relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 right-0 h-1 bg-[#FF4655]" />

        {isLoggingOut ? (
          <div className="flex flex-col items-center text-center space-y-4 py-3">
            <div className="h-12 w-12 rounded-xs bg-[#FF4655]/10 border border-[#FF4655]/40 flex items-center justify-center text-[#FF4655]">
              <Loader2 className="h-6 w-6 animate-spin text-[#FF4655]" />
            </div>

            <div className="space-y-1">
              <h3 className="font-valorant text-base font-extrabold tracking-wider text-vg-ink uppercase">
                Signing Out...
              </h3>
              <p className="text-xs text-vg-ink-muted leading-relaxed max-w-[280px]">
                Closing active sessions and redirecting to login...
              </p>
            </div>

            <div className="w-full bg-vg-surface-alt h-1 overflow-hidden rounded-xs mt-2">
              <div className="h-full bg-[#FF4655] animate-pulse w-full" />
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center text-center space-y-4 pt-1">
            <div className="h-12 w-12 rounded-xs bg-[#FF4655]/10 border border-[#FF4655]/40 flex items-center justify-center text-[#FF4655]">
              <LogOut className="h-6 w-6" />
            </div>

            <h3 className="font-valorant text-lg font-extrabold tracking-wider text-vg-ink uppercase">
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
                className="flex-1 py-2.5 px-4 bg-vg-surface hover:bg-vg-surface-alt border-2 border-vg-line text-vg-ink font-display text-xs font-bold uppercase tracking-wider rounded-xs transition cursor-pointer"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={onConfirmLogout}
                className="flex-1 py-2.5 px-4 bg-[#FF4655] hover:bg-[#e03847] text-white font-display text-xs font-bold uppercase tracking-wider rounded-xs transition cursor-pointer flex items-center justify-center gap-1.5"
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
