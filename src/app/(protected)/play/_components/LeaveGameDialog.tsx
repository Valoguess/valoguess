"use client";

import { LogOut } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

interface LeaveGameDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirmLeave: () => void;
}

export function LeaveGameDialog({
  isOpen,
  onOpenChange,
  onConfirmLeave,
}: LeaveGameDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="bg-vg-canvas border-2 border-vg-line-strong w-[calc(100vw-2rem)] max-w-sm p-6 text-center text-vg-ink shadow-2xl rounded-xs">
        <DialogTitle className="sr-only">Leave Match</DialogTitle>
        <div className="flex flex-col items-center">
          <div className="h-12 w-12 rounded-xs border-2 border-vg-line-strong bg-[#FF4655] flex items-center justify-center mb-4 text-white">
            <LogOut className="h-6 w-6" />
          </div>
          <h3 className="font-valorant text-xl font-extrabold tracking-wider text-vg-ink mb-2 uppercase">
            Leave Match?
          </h3>
          <p className="text-xs text-vg-ink-muted mb-6 font-body leading-relaxed">
            Exiting now forfeits this duel and sends you back to the lobby.
          </p>
          <div className="flex items-center justify-center gap-3 w-full">
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="flex-1 py-2.5 rounded-xs border-2 border-vg-line bg-vg-surface hover:border-vg-line-strong text-vg-ink font-display text-xs font-bold uppercase tracking-wider transition cursor-pointer"
            >
              Stay
            </button>
            <button
              type="button"
              onClick={onConfirmLeave}
              className="flex-1 py-2.5 rounded-xs border-2 border-vg-line-strong bg-[#FF4655] hover:bg-[#e03847] text-white font-display text-xs font-bold uppercase tracking-wider transition cursor-pointer"
            >
              Forfeit
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
