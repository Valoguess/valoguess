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
        className="bg-[#ECE8E1] border-2 border-[#0F1923] text-[#0F1923] w-[calc(100vw-2rem)] max-w-md p-6 shadow-2xl rounded-xs select-none"
      >
        <div className="flex items-center justify-between pb-3 border-b-2 border-[#0F1923]/15">
          <DialogTitle className="font-valorant text-lg font-extrabold tracking-wider text-[#0F1923] flex items-center gap-2 uppercase">
            <HelpCircle className="h-5 w-5 text-[#FF4655]" />
            <span>How to Play</span>
          </DialogTitle>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xs text-[#0F1923]/60 hover:text-[#0F1923] hover:bg-[#DFDAD1] transition cursor-pointer"
            aria-label="Close how to play dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-2.5 py-3 text-left">
          {STEPS.map((step) => (
            <div
              key={step.num}
              className="p-3 rounded-xs border border-[#0F1923]/15 bg-white flex items-start gap-3"
            >
              <span className="font-valorant text-xs font-extrabold text-white bg-[#0F1923] h-6 w-6 flex items-center justify-center rounded-xs shrink-0 mt-0.5">
                {step.num}
              </span>
              <div className="space-y-0.5">
                <h4 className="font-display font-bold text-sm uppercase tracking-wider text-[#0F1923]">
                  {step.title}
                </h4>
                <p className="text-xs text-[#324150] leading-relaxed font-body">
                  {step.text}
                </p>
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full mt-2 py-2.5 bg-[#FF4655] hover:bg-[#e03847] text-white font-display text-sm font-bold uppercase tracking-wider rounded-xs transition cursor-pointer active:scale-98"
        >
          Got It
        </button>
      </DialogContent>
    </Dialog>
  );
}
