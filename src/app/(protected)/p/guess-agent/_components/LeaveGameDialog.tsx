"use client";

import { LogOut } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

interface LeaveGameDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirmLeave: () => void;
  description?: string;
  confirmLabel?: string;
}

export function LeaveGameDialog({
  isOpen,
  onOpenChange,
  onConfirmLeave,
  description = "Exiting now forfeits this duel and sends you back to the lobby.",
  confirmLabel = "Forfeit",
}: LeaveGameDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="board-tray bg-vg-surface w-[calc(100vw-2rem)] max-w-sm p-6 text-center text-vg-ink">
        <DialogTitle className="sr-only">Leave Match</DialogTitle>
        <div className="flex flex-col items-center">
          <div className="tile-well h-12 w-12 border border-vg-accent/40 flex items-center justify-center mb-4 text-vg-accent">
            <LogOut className="h-6 w-6" />
          </div>
          <h3 className="font-display text-xl font-extrabold tracking-tight text-vg-ink mb-2">
            Leave Match?
          </h3>
          <p className="text-xs text-vg-ink-muted mb-6 font-body leading-relaxed">
            {description}
          </p>
          <div className="flex items-center justify-center gap-3 w-full">
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="token-btn-surface flex-1 py-2.5 font-display text-xs font-extrabold uppercase tracking-wider transition hover:brightness-105 cursor-pointer"
            >
              Stay
            </button>
            <button
              type="button"
              onClick={onConfirmLeave}
              className="token-btn-red flex-1 py-2.5 font-display text-xs font-extrabold uppercase tracking-wider transition hover:brightness-105 cursor-pointer"
            >
              {confirmLabel}
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
