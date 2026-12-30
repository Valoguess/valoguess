"use client";

import { useState } from "react";
import { Check, CheckCheck, MessageSquare, Send } from "lucide-react";
import {
  markAdminFeedbackReadAction,
  markAllAdminFeedbackReadAction,
  type AdminFeedbackData,
  type AdminFeedbackItem,
} from "@/actions/admin";
import {
  AdminSendMessageModal,
  type AdminMessageRecipient,
} from "./AdminSendMessageModal";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

type EnjoyedFilter = "ALL" | "UNREAD" | "NOTES" | "YES" | "OKAY" | "NO";

const CATEGORY_BADGE: Record<
  NonNullable<AdminFeedbackItem["category"]>,
  { label: string; className: string }
> = {
  BUG: {
    label: "Bug",
    className: "bg-vg-accent/15 text-vg-accent border-vg-accent/35",
  },
  IDEA: {
    label: "Idea",
    className: "bg-vg-brass/18 text-vg-brass border-vg-brass/45",
  },
  OTHER: {
    label: "Note",
    className: "bg-vg-defense-bg text-vg-defense border-vg-defense/35",
  },
};

const ENJOYED_BADGE: Record<
  NonNullable<AdminFeedbackItem["enjoyed"]>,
  { label: string; className: string }
> = {
  YES: {
    label: "Loved it",
    className: "bg-[#147555]/20 text-vg-mint border-[#147555]/40",
  },
  OKAY: {
    label: "It's okay",
    className: "bg-[#E5A93C]/20 text-vg-brass border-[#E5A93C]/40",
  },
  NO: {
    label: "Not really",
    className: "bg-[#E8454E]/20 text-vg-accent border-[#E8454E]/40",
  },
};

const RETURN_BADGE: Record<
  NonNullable<AdminFeedbackItem["wouldReturn"]>,
  { label: string; className: string }
> = {
  YES: {
    label: "Would return",
    className: "bg-[#147555]/12 text-vg-mint border-[#147555]/30",
  },
  MAYBE: {
    label: "Maybe return",
    className: "bg-[#E5A93C]/12 text-vg-brass border-[#E5A93C]/30",
  },
  NO: {
    label: "Won't return",
    className: "bg-[#E8454E]/12 text-vg-accent border-[#E8454E]/30",
  },
};

function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

export function AdminFeedbackTab({
  data,
  error,
  onRetry,
}: {
  data: AdminFeedbackData | null;
  error: string | null;
  onRetry: () => void;
}) {
  const [filter, setFilter] = useState<EnjoyedFilter>("ALL");
  const [markingId, setMarkingId] = useState<string | null>(null);
  const [isMarkingAll, setIsMarkingAll] = useState(false);
  const [messageRecipient, setMessageRecipient] =
    useState<AdminMessageRecipient | null>(null);

  if (error) {
    return (
      <div className="board-tray border-vg-accent/50 p-4 text-sm text-vg-accent flex items-center justify-between gap-3">
        <span>{error}</span>
        <button
          type="button"
          onClick={onRetry}
          className="token-btn-red px-3 py-1.5 text-xs font-display font-bold uppercase tracking-wider cursor-pointer shrink-0"
        >
          Retry
        </button>
      </div>
    );
  }

  const enjoyedCounts = data?.enjoyedCounts ?? { YES: 0, OKAY: 0, NO: 0 };
  const returnCounts = data?.returnCounts ?? { YES: 0, MAYBE: 0, NO: 0 };
  const unreadCount = data?.unreadCount ?? 0;

  const items = (data?.items ?? []).filter((item) => {
    if (filter === "ALL") return true;
    if (filter === "UNREAD") return !item.seenAt;
    if (filter === "NOTES") return !item.enjoyed;
    return item.enjoyed === filter;
  });

  const handleMarkRead = async (id: string) => {
    setMarkingId(id);
    try {
      const res = await markAdminFeedbackReadAction(id);
      if (!res.success) {
        toast.error(res.error || "Failed to mark feedback as read");
        return;
      }
      onRetry();
    } finally {
      setMarkingId(null);
    }
  };

  const handleMarkAllRead = async () => {
    setIsMarkingAll(true);
    try {
      const res = await markAllAdminFeedbackReadAction();
      if (!res.success) {
        toast.error(res.error || "Failed to mark all feedback as read");
        return;
      }
      toast.success("All feedback marked as read");
      onRetry();
    } finally {
      setIsMarkingAll(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 flex-1 max-w-3xl">
          <div className="board-tray px-3.5 py-2.5">
            <div className="text-[11px] font-semibold text-vg-ink-muted">Total</div>
            <div className="font-display text-xl font-black tabular-nums text-vg-ink">
              {data?.total ?? 0}
            </div>
          </div>
          <div className="board-tray px-3.5 py-2.5">
            <div className="text-[11px] font-semibold text-vg-brass">Unread</div>
            <div className="font-display text-xl font-black tabular-nums text-vg-ink">
              {unreadCount}
            </div>
          </div>
          <div className="board-tray px-3.5 py-2.5">
            <div className="text-[11px] font-semibold text-vg-mint">Liked</div>
            <div className="font-display text-xl font-black tabular-nums text-vg-ink">
              {enjoyedCounts.YES}
            </div>
          </div>
          <div className="board-tray px-3.5 py-2.5">
            <div className="text-[11px] font-semibold text-vg-mint">Would Return</div>
            <div className="font-display text-xl font-black tabular-nums text-vg-ink">
              {returnCounts.YES}
            </div>
          </div>
          <div className="board-tray px-3.5 py-2.5">
            <div className="text-[11px] font-semibold text-vg-accent">Not Really</div>
            <div className="font-display text-xl font-black tabular-nums text-vg-ink">
              {enjoyedCounts.NO}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {unreadCount > 0 && (
            <button
              type="button"
              disabled={isMarkingAll}
              onClick={() => void handleMarkAllRead()}
              className="token-btn-surface px-3 py-1.5 text-xs font-display font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <CheckCheck className="h-3.5 w-3.5" />
              <span>Mark all read</span>
            </button>
          )}

          <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-vg-well border border-vg-line">
            {(
              ["ALL", "UNREAD", "NOTES", "YES", "OKAY", "NO"] as EnjoyedFilter[]
            ).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={cn(
                  "px-2.5 py-1.5 rounded-lg text-xs font-display font-bold uppercase tracking-wider transition cursor-pointer",
                  filter === key
                    ? "bg-vg-surface text-vg-ink border border-vg-line-strong"
                    : "text-vg-ink-muted hover:text-vg-ink border border-transparent",
                )}
              >
                {key === "ALL"
                  ? "All"
                  : key === "UNREAD"
                    ? "Unread"
                    : key === "NOTES"
                      ? "Notes"
                      : key === "YES"
                        ? "Loved"
                        : key === "OKAY"
                          ? "Okay"
                          : "No"}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="board-tray overflow-hidden">
        {items.length === 0 ? (
          <div className="p-10 text-center text-sm text-vg-ink-muted flex flex-col items-center gap-2">
            <MessageSquare className="h-6 w-6 opacity-50" />
            <span>
              {filter === "UNREAD"
                ? "All feedback has been read."
                : "No feedback submitted yet."}
            </span>
          </div>
        ) : (
          <div className="divide-y divide-vg-line">
            {items.map((item) => {
              const categoryBadge = item.category
                ? CATEGORY_BADGE[item.category]
                : null;
              const enjoyedBadge = item.enjoyed
                ? ENJOYED_BADGE[item.enjoyed]
                : null;
              const returnBadge = item.wouldReturn
                ? RETURN_BADGE[item.wouldReturn]
                : null;
              const isUnread = !item.seenAt;
              return (
                <div
                  key={item.id}
                  className={cn(
                    "p-4 flex flex-col gap-2 border-l-2",
                    isUnread
                      ? "border-l-vg-accent bg-vg-surface-alt/30"
                      : "border-l-transparent",
                  )}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      {categoryBadge && (
                        <span
                          className={cn(
                            "px-2 py-0.5 rounded-md border text-[11px] font-display font-extrabold uppercase tracking-wide",
                            categoryBadge.className,
                          )}
                        >
                          {categoryBadge.label}
                        </span>
                      )}
                      {enjoyedBadge && (
                        <span
                          className={cn(
                            "px-2 py-0.5 rounded-md border text-[11px] font-display font-extrabold uppercase tracking-wide",
                            enjoyedBadge.className,
                          )}
                        >
                          {enjoyedBadge.label}
                        </span>
                      )}
                      {returnBadge && (
                        <span
                          className={cn(
                            "px-2 py-0.5 rounded-md border text-[11px] font-semibold",
                            returnBadge.className,
                          )}
                        >
                          {returnBadge.label}
                        </span>
                      )}
                      <span className="text-xs font-bold text-vg-ink">
                        {item.userName}
                      </span>
                      {item.repliedAt ? (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-display font-bold uppercase bg-vg-mint-bg text-vg-mint border border-vg-mint/35">
                          Replied
                        </span>
                      ) : item.seenAt ? (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-display font-bold uppercase bg-vg-well text-vg-ink-muted border border-vg-line">
                          Seen
                        </span>
                      ) : (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-display font-bold uppercase bg-vg-accent/15 text-vg-accent border border-vg-accent/35">
                          Unread
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] font-mono text-vg-ink-muted tabular-nums">
                      {formatDate(item.createdAt)}
                    </span>
                  </div>

                  {item.message ? (
                    <p className="text-sm text-vg-ink-soft leading-relaxed">
                      {item.message}
                    </p>
                  ) : (
                    <p className="text-xs text-vg-ink-muted italic">
                      No note provided.
                    </p>
                  )}

                  <div className="flex items-center justify-end gap-2 pt-1">
                    {isUnread && (
                      <button
                        type="button"
                        disabled={markingId === item.id}
                        onClick={() => void handleMarkRead(item.id)}
                        className="px-2.5 py-1 rounded-md border border-vg-line bg-vg-well text-vg-ink-soft hover:text-vg-ink hover:border-vg-line-strong text-[11px] font-display font-bold inline-flex items-center gap-1 transition cursor-pointer disabled:opacity-50"
                      >
                        <Check className="h-3 w-3" />
                        <span>Mark read</span>
                      </button>
                    )}
                    {item.userId && (
                      <button
                        type="button"
                        onClick={() =>
                          setMessageRecipient({
                            userId: item.userId!,
                            userName: item.userName,
                            feedbackId: item.id,
                            feedbackMessage: item.message,
                          })
                        }
                        className="px-2.5 py-1 rounded-md border border-vg-brass/45 bg-vg-brass/15 text-vg-brass hover:bg-vg-brass hover:text-[#1D1E20] text-[11px] font-display font-bold inline-flex items-center gap-1 transition cursor-pointer"
                      >
                        <Send className="h-3 w-3" />
                        <span>Message</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <AdminSendMessageModal
        recipient={messageRecipient}
        onClose={() => setMessageRecipient(null)}
        onSent={onRetry}
      />
    </div>
  );
}
