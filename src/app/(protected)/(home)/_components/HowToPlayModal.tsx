"use client";

import React from "react";
import { HelpCircle, X } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

type HowToPlayModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

const STEPS = [
  {
    num: "1",
    title: "Get your secret agent",
    text: "Both players are dealt a hidden VALORANT agent from the 30-agent roster.",
  },
  {
    num: "2",
    title: "Ask yes/no questions",
    text: "Use the preset question deck or go freeform on voice/chat to probe abilities, roles, and origins.",
  },
  {
    num: "3",
    title: "Stamp out suspects",
    text: "Tap agent cards on your board to eliminate them as you narrow down the possibilities.",
  },
  {
    num: "4",
    title: "Lock in your guess",
    text: "Guess your opponent's secret agent first to claim the win, then hit Rematch.",
  },
];

export function HowToPlayModal({ isOpen, onClose }: HowToPlayModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent
        showCloseButton={false}
        className="board-tray bg-vg-surface text-vg-ink w-[calc(100vw-2rem)] max-w-md p-6 select-none"
      >
        <div className="flex items-center justify-between pb-3 border-b border-vg-line">
          <DialogTitle className="font-display text-lg font-extrabold tracking-tight text-vg-ink flex items-center gap-2">
            <HelpCircle className="h-5 w-5 text-vg-accent" />
            <span>How to Play</span>
          </DialogTitle>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md text-vg-ink-muted hover:text-vg-ink hover:bg-vg-surface-alt transition cursor-pointer"
            aria-label="Close how to play dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-2.5 py-3 text-left">
          {STEPS.map((step) => (
            <div
              key={step.num}
              className="tile-well p-3 border border-vg-line flex items-start gap-3"
            >
              <span className="font-display text-xs font-extrabold text-[#FAF7F0] bg-vg-accent h-6 w-6 flex items-center justify-center rounded-md shrink-0 mt-0.5 shadow-sm">
                {step.num}
              </span>
              <div className="space-y-0.5">
                <h4 className="font-display font-bold text-sm text-vg-ink">
                  {step.title}
                </h4>
                <p className="text-xs text-vg-ink-soft leading-relaxed font-body">
                  {step.text}
                </p>
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="token-btn-red w-full mt-2 py-2.5 font-display text-xs font-extrabold uppercase tracking-wider transition hover:brightness-105 active:translate-y-0.5 cursor-pointer"
        >
          Got It
        </button>
      </DialogContent>
    </Dialog>
  );
}
