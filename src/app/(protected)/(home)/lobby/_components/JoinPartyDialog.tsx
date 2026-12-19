"use client";

import React, { useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Hash, Loader2, ArrowRight } from "lucide-react";

interface JoinPartyDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onJoinParty: (code: string) => void;
  isJoining?: boolean;
}

export function JoinPartyDialog({
  isOpen,
  onOpenChange,
  onJoinParty,
  isJoining = false,
}: JoinPartyDialogProps) {
  const [codeInput, setCodeInput] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = codeInput.trim().replace(/^#/, "").toLowerCase();
    if (!clean || isJoining) return;
    onJoinParty(clean);
    setCodeInput("");
    onOpenChange(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="bg-vg-canvas border-2 border-vg-line-strong text-vg-ink sm:max-w-sm w-[calc(100vw-2rem)] p-6 select-none rounded-xs shadow-2xl">
        <DialogTitle className="sr-only">Join Party</DialogTitle>

        <div className="flex flex-col items-center text-center">
          <div className="h-12 w-12 rounded-xs border-2 border-vg-line-strong bg-vg-surface flex items-center justify-center text-[#FF4655] mb-3.5">
            <Hash className="h-6 w-6" />
          </div>

          <h3 className="font-valorant text-lg font-extrabold tracking-wider text-vg-ink mb-1.5 uppercase">
            Join With Party Code
          </h3>
          <p className="text-xs text-vg-ink-muted font-body mb-5 leading-relaxed">
            Paste the 6-character code shared by your opponent to jump straight into their duel.
          </p>

          <form onSubmit={handleSubmit} className="w-full space-y-3.5">
            <input
              type="text"
              autoFocus
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value)}
              placeholder="A1B2C3"
              className="w-full h-11 bg-vg-surface border-2 border-vg-line focus:border-[#FF4655] px-3.5 rounded-xs font-mono font-bold text-sm text-vg-ink placeholder-vg-ink-muted outline-none transition uppercase tracking-[0.2em] text-center"
            />

            <div className="flex items-center gap-2.5 w-full pt-1">
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                className="flex-1 h-10 rounded-xs border-2 border-vg-line bg-vg-surface hover:bg-vg-surface-alt text-vg-ink font-display font-bold text-xs uppercase tracking-wider transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!codeInput.trim() || isJoining}
                className="flex-1 h-10 rounded-xs bg-[#FF4655] hover:bg-[#e03847] text-white font-display font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-40 active:scale-[0.98]"
              >
                {isJoining ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Joining...</span>
                  </>
                ) : (
                  <>
                    <span>Join Party</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
