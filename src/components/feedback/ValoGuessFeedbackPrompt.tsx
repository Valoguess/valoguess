"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Check, Loader2, Send, X } from "lucide-react";
import { submitSiteFeedback } from "@/actions/feedback";
import {
  GAME_COMPLETED_EVENT,
  hasCompletedGame,
  isFeedbackDone,
  markFeedbackDone,
} from "@/lib/feedbackTrigger";
import { useGameStore } from "@/store/gameStore";
import { useCalloutsStore } from "@/store/calloutsStore";
import { useThirdWheelStore } from "@/store/thirdWheelStore";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

type EnjoyedOption = "YES" | "OKAY" | "NO";
type ReturnOption = "YES" | "MAYBE" | "NO";

const SAFE_PATHS = new Set([
  "/lobby",
  "/game",
  "/history",
  "/leaderboard",
  "/settings",
]);

const ENJOYED_OPTIONS: { value: EnjoyedOption; label: string; activeClass: string }[] = [
  {
    value: "YES",
    label: "Loved it",
    activeClass: "bg-[#147555] text-[#FAF7F0] border-[#147555]",
  },
  {
    value: "OKAY",
    label: "It's okay",
    activeClass: "bg-[#E5A93C] text-[#1D1E20] border-[#E5A93C]",
  },
  {
    value: "NO",
    label: "Not really",
    activeClass: "bg-[#E8454E] text-[#FAF7F0] border-[#E8454E]",
  },
];

const RETURN_OPTIONS: { value: ReturnOption; label: string; activeClass: string }[] = [
  {
    value: "YES",
    label: "Definitely",
    activeClass: "bg-[#147555] text-[#FAF7F0] border-[#147555]",
  },
  {
    value: "MAYBE",
    label: "Maybe",
    activeClass: "bg-[#E5A93C] text-[#1D1E20] border-[#E5A93C]",
  },
  {
    value: "NO",
    label: "Probably not",
    activeClass: "bg-[#E8454E] text-[#FAF7F0] border-[#E8454E]",
  },
];

export function ValoGuessFeedbackPrompt() {
  const pathname = usePathname();
  const guessStatus = useGameStore((s) => s.game?.status);
  const calloutsStatus = useCalloutsStore((s) => s.game?.status);
  const thirdWheelStatus = useThirdWheelStore((s) => s.game?.status);

  const [eligible, setEligible] = useState(false);
  const [enjoyed, setEnjoyed] = useState<EnjoyedOption | null>(null);
  const [wouldReturn, setWouldReturn] = useState<ReturnOption | null>(null);
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const syncEligibility = () => {
      setEligible(hasCompletedGame() && !isFeedbackDone());
    };
    syncEligibility();
    window.addEventListener(GAME_COMPLETED_EVENT, syncEligibility);
    return () => {
      window.removeEventListener(GAME_COMPLETED_EVENT, syncEligibility);
    };
  }, []);

  const canShowOnRoute =
    SAFE_PATHS.has(pathname) ||
    (pathname === "/p/guess-agent" && guessStatus === "FINISHED") ||
    (pathname === "/p/callouts" && calloutsStatus === "FINISHED") ||
    (pathname === "/p/third-wheel" && thirdWheelStatus === "FINISHED");

  const isVisible = submitted || (eligible && canShowOnRoute);

  useEffect(() => {
    if (!isVisible) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (document.querySelector('[role="dialog"]')) return;
      if (submitted) {
        setSubmitted(false);
        return;
      }
      markFeedbackDone();
      setEligible(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isVisible, submitted]);

  if (!isVisible) {
    return null;
  }

  const handleDismiss = () => {
    markFeedbackDone();
    setEligible(false);
    setSubmitted(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!enjoyed || !wouldReturn || submitting) return;

    setSubmitting(true);
    try {
      const res = await submitSiteFeedback({
        enjoyed,
        wouldReturn,
        message: message.trim() || undefined,
      });

      if (!res.success) {
        toast.error(res.error || "Could not send feedback.");
        setSubmitting(false);
        return;
      }

      markFeedbackDone();
      setEligible(false);
      setSubmitted(true);
    } catch {
      toast.error("Could not send feedback.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <aside
        aria-label="Feedback confirmation"
        className="fixed bottom-4 right-4 z-40 w-[min(340px,calc(100vw-2rem))] board-tray p-4 shadow-xl flex items-center justify-between gap-3"
      >
        <div className="flex items-center gap-2.5 text-sm font-medium text-vg-ink">
          <span className="h-6 w-6 rounded-full bg-[#147555] text-[#FAF7F0] flex items-center justify-center shrink-0">
            <Check className="h-3.5 w-3.5" />
          </span>
          <span>Thanks for the feedback!</span>
        </div>
        <button
          type="button"
          onClick={() => setSubmitted(false)}
          aria-label="Close feedback confirmation"
          className="p-1 rounded-md text-vg-ink-muted hover:text-vg-ink transition cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </aside>
    );
  }

  return (
    <aside
      aria-label="ValoGuess feedback"
      className="fixed bottom-4 right-4 z-40 w-[min(340px,calc(100vw-2rem))] board-tray p-4 shadow-xl flex flex-col gap-3"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="font-display text-sm font-black text-vg-ink leading-tight">
            Did you like ValoGuess?
          </h2>
          <p className="text-[11px] text-vg-ink-muted mt-0.5">
            Quick 10-second check — only asked once.
          </p>
        </div>
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Dismiss feedback prompt"
          className="p-1 -m-1 rounded-md text-vg-ink-muted hover:text-vg-ink transition cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <div className="grid grid-cols-3 gap-1.5">
          {ENJOYED_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setEnjoyed(option.value)}
              disabled={submitting}
              className={cn(
                "h-8 px-2 rounded-lg border text-[11px] font-display font-bold transition cursor-pointer disabled:opacity-50",
                enjoyed === option.value
                  ? option.activeClass
                  : "bg-vg-canvas border-vg-line text-vg-ink-muted hover:text-vg-ink hover:border-vg-line-strong",
              )}
            >
              {option.label}
            </button>
          ))}
        </div>

        {enjoyed && (
          <div className="flex flex-col gap-2.5 pt-2 border-t border-vg-line">
            <span className="text-xs font-semibold text-vg-ink-soft">
              Would you play again?
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              {RETURN_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setWouldReturn(option.value)}
                  disabled={submitting}
                  className={cn(
                    "h-8 px-2 rounded-lg border text-[11px] font-display font-bold transition cursor-pointer disabled:opacity-50",
                    wouldReturn === option.value
                      ? option.activeClass
                      : "bg-vg-canvas border-vg-line text-vg-ink-muted hover:text-vg-ink hover:border-vg-line-strong",
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 pt-0.5">
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                maxLength={300}
                placeholder="Anything to improve? (optional)"
                disabled={submitting}
                className="flex-1 h-9 px-3 rounded-lg bg-vg-canvas border border-vg-line focus:border-vg-accent text-xs text-vg-ink placeholder:text-vg-ink-muted outline-none transition disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={!wouldReturn || submitting}
                className="h-9 px-3 token-btn-red text-xs font-display font-extrabold inline-flex items-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-45"
              >
                {submitting ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Send className="h-3.5 w-3.5" />
                )}
                <span>Send</span>
              </button>
            </div>
          </div>
        )}
      </form>
    </aside>
  );
}
