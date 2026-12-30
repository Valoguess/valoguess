"use client";

import { useEffect, useState } from "react";
import { Loader2, Send } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { sendAdminNotificationAction } from "@/actions/admin";
import { toast } from "sonner";

export interface AdminMessageRecipient {
  userId: string;
  userName: string;
  feedbackId?: string;
  feedbackMessage?: string | null;
}

const TEMPLATES: { label: string; title: string; body: string }[] = [
  {
    label: "Got it",
    title: "Got your feedback",
    body: "Thanks for sharing — we read your feedback and noted it down.",
  },
  {
    label: "Working on it",
    title: "Working on your feedback",
    body: "Good news — we're actively working on what you suggested.",
  },
  {
    label: "Implemented",
    title: "Your feedback is live!",
    body: "We shipped an update based on your feedback. Thanks for helping improve ValoGuess!",
  },
  {
    label: "Note",
    title: "Message from ValoGuess",
    body: "",
  },
];

export function AdminSendMessageModal({
  recipient,
  onClose,
  onSent,
}: {
  recipient: AdminMessageRecipient | null;
  onClose: () => void;
  onSent?: () => void;
}) {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [actionUrl, setActionUrl] = useState("");
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    if (!recipient) return;
    setTitle(recipient.feedbackId ? "Got your feedback" : "Message from ValoGuess");
    setBody("");
    setActionUrl("");
  }, [recipient]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!recipient) return;
    const cleanTitle = title.trim();
    const cleanBody = body.trim();
    if (!cleanTitle || !cleanBody) return;

    setIsSending(true);
    try {
      const res = await sendAdminNotificationAction({
        userId: recipient.userId,
        title: cleanTitle,
        body: cleanBody,
        actionUrl: actionUrl.trim() || undefined,
        feedbackId: recipient.feedbackId,
      });

      if (!res.success) {
        toast.error(res.error || "Failed to send message");
        return;
      }

      toast.success(`Message sent to ${recipient.userName}`);
      onSent?.();
      onClose();
    } finally {
      setIsSending(false);
    }
  };

  return (
    <Dialog
      open={Boolean(recipient)}
      onOpenChange={(open) => {
        if (!open && !isSending) onClose();
      }}
    >
      <DialogContent className="board-tray text-vg-ink sm:max-w-md w-[calc(100vw-2rem)] p-5 shadow-2xl">
        <DialogTitle className="font-display text-lg font-extrabold tracking-tight text-vg-ink">
          Message {recipient?.userName}
        </DialogTitle>
        <p className="text-xs text-vg-ink-muted -mt-2">
          {recipient?.feedbackId
            ? "Sends a notification and marks this feedback as replied."
            : "Sends a direct notification to their ValoGuess inbox."}
        </p>

        {recipient?.feedbackMessage && (
          <div className="rounded-lg bg-vg-well border border-vg-line px-3 py-2 text-xs text-vg-ink-soft italic">
            &ldquo;{recipient.feedbackMessage}&rdquo;
          </div>
        )}

        <div className="flex flex-wrap items-center gap-1.5">
          {TEMPLATES.map((tpl) => (
            <button
              key={tpl.label}
              type="button"
              onClick={() => {
                setTitle(tpl.title);
                if (tpl.body) setBody(tpl.body);
              }}
              className="px-2.5 py-1 rounded-md border border-vg-line bg-vg-well hover:border-vg-brass/60 text-[11px] font-display font-bold text-vg-ink-soft hover:text-vg-ink transition cursor-pointer"
            >
              {tpl.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="flex flex-col gap-1">
            <label
              htmlFor="admin-msg-title"
              className="text-xs font-semibold text-vg-ink-soft"
            >
              Title
            </label>
            <input
              id="admin-msg-title"
              type="text"
              required
              maxLength={80}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Title..."
              className="w-full h-10 px-3 bg-vg-canvas border border-vg-line-strong focus:border-vg-accent rounded-lg text-sm text-vg-ink placeholder:text-vg-ink-muted outline-none"
            />
          </div>

          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between">
              <label
                htmlFor="admin-msg-body"
                className="text-xs font-semibold text-vg-ink-soft"
              >
                Message
              </label>
              <span className="font-mono text-[10px] text-vg-ink-muted tabular-nums">
                {body.length}/400
              </span>
            </div>
            <textarea
              id="admin-msg-body"
              required
              rows={3}
              maxLength={400}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Write your message..."
              className="w-full px-3 py-2 bg-vg-canvas border border-vg-line-strong focus:border-vg-accent rounded-lg text-sm text-vg-ink placeholder:text-vg-ink-muted outline-none resize-none"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="admin-msg-url"
              className="text-xs font-semibold text-vg-ink-soft"
            >
              Link (optional)
            </label>
            <input
              id="admin-msg-url"
              type="text"
              maxLength={200}
              value={actionUrl}
              onChange={(e) => setActionUrl(e.target.value)}
              placeholder="/leaderboard"
              className="w-full h-9 px-3 bg-vg-canvas border border-vg-line focus:border-vg-accent rounded-lg text-xs font-mono text-vg-ink placeholder:text-vg-ink-muted outline-none"
            />
          </div>

          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              disabled={isSending}
              onClick={onClose}
              className="flex-1 h-10 token-btn-surface text-xs font-display font-bold cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSending || !title.trim() || !body.trim()}
              className="flex-1 h-10 token-btn-red text-xs font-display font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {isSending ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Send className="h-3.5 w-3.5" />
              )}
              <span>Send message</span>
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
