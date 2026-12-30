"use client";

import { useState } from "react";
import { Loader2, Send } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { submitFeedbackNote } from "@/actions/feedback";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

type NoteCategory = "IDEA" | "BUG" | "OTHER";

const CATEGORIES: { id: NoteCategory; label: string; placeholder: string }[] = [
  {
    id: "IDEA",
    label: "Idea",
    placeholder: "Share an idea or suggestion…",
  },
  {
    id: "BUG",
    label: "Bug",
    placeholder: "What broke and how did it happen?",
  },
  {
    id: "OTHER",
    label: "Other",
    placeholder: "Write your note…",
  },
];

export function FeedbackNoteModal({
  isOpen,
  onOpenChange,
}: {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [category, setCategory] = useState<NoteCategory>("IDEA");
  const [message, setMessage] = useState("");
  const [isSending, setIsSending] = useState(false);

  const activeCategory =
    CATEGORIES.find((item) => item.id === category) ?? CATEGORIES[0]!;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = message.trim();
    if (cleaned.length < 3) return;

    setIsSending(true);
    try {
      const res = await submitFeedbackNote({
        category,
        message: cleaned,
      });

      if (!res.success) {
        toast.error(res.error || "Could not send feedback.");
        return;
      }

      toast.success("Thanks! Your note was sent.");
      setMessage("");
      setCategory("IDEA");
      onOpenChange(false);
    } catch {
      toast.error("Could not send feedback. Please try again.");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!isSending) onOpenChange(open);
      }}
    >
      <DialogContent className="board-tray text-vg-ink sm:max-w-md w-[calc(100vw-2rem)] p-5 shadow-2xl">
        <DialogTitle className="font-display text-lg font-extrabold tracking-tight text-vg-ink">
          Send feedback
        </DialogTitle>
        <p className="text-xs text-vg-ink-muted -mt-2">
          Spotted a bug or have an idea? Drop a quick note — we read all of them.
        </p>

        <form onSubmit={handleSubmit} className="space-y-3 mt-1">
          <div className="inline-flex w-full p-1 rounded-xl bg-vg-well border border-vg-line gap-1">
            {CATEGORIES.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={category === item.id}
                onClick={() => setCategory(item.id)}
                className={cn(
                  "flex-1 py-1.5 rounded-lg text-xs font-display font-bold transition cursor-pointer",
                  category === item.id
                    ? "bg-vg-ink text-vg-canvas"
                    : "text-vg-ink-muted hover:text-vg-ink",
                )}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-1">
            <textarea
              required
              autoFocus
              rows={4}
              minLength={3}
              maxLength={400}
              aria-label="Feedback note"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={activeCategory.placeholder}
              className="w-full px-3 py-2.5 bg-vg-canvas border border-vg-line-strong focus:border-vg-accent rounded-xl text-sm text-vg-ink placeholder:text-vg-ink-muted outline-none resize-none"
            />
            <span className="self-end font-mono text-[10px] text-vg-ink-muted tabular-nums">
              {message.length}/400
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={isSending}
              onClick={() => onOpenChange(false)}
              className="flex-1 h-10 token-btn-surface text-xs font-display font-bold cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSending || message.trim().length < 3}
              className="flex-1 h-10 token-btn-red text-xs font-display font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {isSending ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Send className="h-3.5 w-3.5" />
              )}
              <span>Send note</span>
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
