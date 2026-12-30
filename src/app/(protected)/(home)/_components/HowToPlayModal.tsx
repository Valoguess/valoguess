"use client";

import { useState } from "react";
import Link from "next/link";
import { ExternalLink, HelpCircle, X } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

type HowToPlayModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

type GuideTab = "guess-agent" | "third-wheel" | "callouts";

const GUESS_AGENT_STEPS = [
  {
    num: "1",
    title: "Get your secret agent",
    text: "Both players are secretly assigned one agent from the 30-agent VALORANT roster.",
  },
  {
    num: "2",
    title: "Ask yes/no questions",
    text: "Pick from Easy, Balanced, or Hard preset decks — or play Freeform on voice chat.",
  },
  {
    num: "3",
    title: "Stamp out suspects",
    text: "Tap cards on your board to stamp them OUT as you narrow down your rival's pick.",
  },
  {
    num: "4",
    title: "Lock in your guess",
    text: "Guess your rival's secret agent first to win the round and keep the series going.",
  },
];

const THIRD_WHEEL_STEPS = [
  {
    num: "1",
    title: "3 players, 1 Third Wheel",
    text: "Each round one player is the Third Wheel and picks a secret agent while the other two guess.",
  },
  {
    num: "2",
    title: "Drop clues to steer or stump",
    text: "Give preset yes/no clues or write custom hints. Stump mode rewards surviving clues and missed guesses.",
  },
  {
    num: "3",
    title: "Race to deduce",
    text: "Both guessers narrow down the board from the same clues and lock in their guess before passing.",
  },
  {
    num: "4",
    title: "Rotate & score",
    text: "The Third Wheel role rotates each round. Highest total score across all rounds wins.",
  },
];

const CALLOUTS_STEPS = [
  {
    num: "1",
    title: "Pick teams & IGLs",
    text: "Split into Attack and Defense (4–10 players). Each team picks 1 IGL and 1+ Operatives.",
  },
  {
    num: "2",
    title: "Give a one-word clue",
    text: "IGLs see the server-masked keycard colors and give a single clue word + number of matching cards.",
  },
  {
    num: "3",
    title: "Mark, then Lock",
    text: "Operatives click cards to discuss/mark them with teammates, then hit Lock to flip the card.",
  },
  {
    num: "4",
    title: "Dodge the Spike",
    text: "Find all of your team's cards first to win. Flipping the Spike loses instantly — no second chances.",
  },
];

export function HowToPlayModal({ isOpen, onClose }: HowToPlayModalProps) {
  const [tab, setTab] = useState<GuideTab>("guess-agent");
  const steps =
    tab === "guess-agent"
      ? GUESS_AGENT_STEPS
      : tab === "third-wheel"
        ? THIRD_WHEEL_STEPS
        : CALLOUTS_STEPS;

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

        <div className="tile-well p-1 border border-vg-line grid grid-cols-3 gap-1 mt-3">
          <button
            type="button"
            onClick={() => setTab("guess-agent")}
            className={cn(
              "py-1.5 px-2 rounded-md text-[11px] sm:text-xs font-display font-extrabold transition cursor-pointer",
              tab === "guess-agent"
                ? "bg-vg-surface text-vg-ink border border-vg-line-strong shadow-xs"
                : "text-vg-ink-muted hover:text-vg-ink border border-transparent",
            )}
          >
            Guess Agent · 1v1
          </button>
          <button
            type="button"
            onClick={() => setTab("third-wheel")}
            className={cn(
              "py-1.5 px-2 rounded-md text-[11px] sm:text-xs font-display font-extrabold transition cursor-pointer",
              tab === "third-wheel"
                ? "bg-vg-surface text-vg-ink border border-vg-line-strong shadow-xs"
                : "text-vg-ink-muted hover:text-vg-ink border border-transparent",
            )}
          >
            Third Wheel · 3p
          </button>
          <button
            type="button"
            onClick={() => setTab("callouts")}
            className={cn(
              "py-1.5 px-2 rounded-md text-[11px] sm:text-xs font-display font-extrabold transition cursor-pointer",
              tab === "callouts"
                ? "bg-vg-surface text-vg-ink border border-vg-line-strong shadow-xs"
                : "text-vg-ink-muted hover:text-vg-ink border border-transparent",
            )}
          >
            Callouts · 4–10p
          </button>
        </div>

        <div className="space-y-2.5 py-3 text-left">
          {steps.map((step) => (
            <div
              key={step.num}
              className="tile-well p-3 border border-vg-line flex items-start gap-3"
            >
              <span
                className={cn(
                  "font-display text-xs font-extrabold h-6 w-6 flex items-center justify-center rounded-md shrink-0 mt-0.5 shadow-sm",
                  tab === "guess-agent"
                    ? "bg-vg-accent text-[#FAF7F0]"
                    : tab === "third-wheel"
                      ? "bg-[#E5A93C] text-[#1D1E20]"
                      : "bg-[#1D4ED8] text-[#FAF7F0]",
                )}
              >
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

        <div className="flex items-center justify-center gap-4 text-[11px] font-semibold text-vg-ink-muted pb-3">
          <Link
            href="/faq"
            onClick={onClose}
            className="hover:text-vg-ink transition"
          >
            FAQ
          </Link>
          <a
            href="https://discord.gg/tRe56STQd"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 hover:text-vg-ink transition"
          >
            <span>Discord</span>
            <ExternalLink className="h-3 w-3 opacity-70" />
          </a>
          <a
            href="https://github.com/valoguess"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 hover:text-vg-ink transition"
          >
            <span>GitHub</span>
            <ExternalLink className="h-3 w-3 opacity-70" />
          </a>
          <a
            href="https://x.com/playvaloguess"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 hover:text-vg-ink transition"
          >
            <span>X</span>
            <ExternalLink className="h-3 w-3 opacity-70" />
          </a>
          <a
            href="https://youtube.com/@playvaloguess"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 hover:text-vg-ink transition"
          >
            <span>YouTube</span>
            <ExternalLink className="h-3 w-3 opacity-70" />
          </a>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="token-btn-red w-full py-2.5 font-display text-xs font-extrabold uppercase tracking-wider transition hover:brightness-105 active:translate-y-0.5 cursor-pointer"
        >
          Got It
        </button>
      </DialogContent>
    </Dialog>
  );
}
