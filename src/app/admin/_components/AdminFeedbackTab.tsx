"use client";

import { useMemo, useState } from "react";
import {
  Check,
  CheckCheck,
  Inbox,
  MessageSquare,
  Reply,
  RotateCcw,
  Search,
  ThumbsDown,
  ThumbsUp,
} from "lucide-react";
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

type FeedbackFilter = "ALL" | "UNREAD" | "NOTES" | "YES" | "OKAY" | "NO";

const CATEGORY_BADGE: Record<
  NonNullable<AdminFeedbackItem["category"]>,
  { label: string; className: string }
> = {
  BUG: {
    label: "Bug",
    className: "bg-vg-accent/12 text-vg-accent border-vg-accent/30",
  },
  IDEA: {
    label: "Idea",
    className: "bg-vg-brass/15 text-vg-brass border-vg-brass/35",
  },
  OTHER: {
    label: "Note",
    className: "bg-vg-defense-bg text-vg-defense border-vg-defense/30",
  },
};

const ENJOYED_BADGE: Record<
  NonNullable<AdminFeedbackItem["enjoyed"]>,
  { label: string; className: string }
> = {
  YES: {
    label: "Loved it",
    className: "bg-vg-mint-bg text-vg-mint border-vg-mint/30",
  },
  OKAY: {
    label: "It's okay",
    className: "bg-vg-brass/15 text-vg-brass border-vg-brass/35",
  },
  NO: {
    label: "Not really",
    className: "bg-vg-accent/12 text-vg-accent border-vg-accent/30",
  },
};

const RETURN_LABEL: Record<
  NonNullable<AdminFeedbackItem["wouldReturn"]>,
  string
> = {
  YES: "Would return",
  MAYBE: "Maybe return",
  NO: "Won't return",
};

const FILTER_OPTIONS: Array<{ id: FeedbackFilter; label: string }> = [
  { id: "ALL", label: "All" },
  { id: "UNREAD", label: "Unread" },
  { id: "NOTES", label: "Notes" },
  { id: "YES", label: "Loved" },
  { id: "OKAY", label: "Okay" },
  { id: "NO", label: "Not really" },
];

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
  const [filter, setFilter] = useState<FeedbackFilter>("ALL");
  const [search, setSearch] = useState("");
  const [markingId, setMarkingId] = useState<string | null>(null);
  const [isMarkingAll, setIsMarkingAll] = useState(false);
  const [messageRecipient, setMessageRecipient] =
    useState<AdminMessageRecipient | null>(null);

  const enjoyedCounts = data?.enjoyedCounts ?? { YES: 0, OKAY: 0, NO: 0 };
  const returnCounts = data?.returnCounts ?? { YES: 0, MAYBE: 0, NO: 0 };
  const unreadCount = data?.unreadCount ?? 0;

  const items = useMemo(() => {
    const rows = data?.items ?? [];
    const q = search.trim().toLowerCase();
    return rows.filter((item) => {
      if (filter === "UNREAD" && item.seenAt) return false;
      if (filter === "NOTES" && item.enjoyed) return false;
      if (
        (filter === "YES" || filter === "OKAY" || filter === "NO") &&
        item.enjoyed !== filter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        item.userName.toLowerCase().includes(q) ||
        (item.message ?? "").toLowerCase().includes(q) ||
        (item.category ?? "").toLowerCase().includes(q)
      );
    });
  }, [data?.items, filter, search]);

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

  const hasActiveSearchOrFilter = filter !== "ALL" || search.trim().length > 0;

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
    <div className="space-y-5">
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <FeedbackStatCard
          icon={<MessageSquare className="h-4 w-4 text-vg-defense" />}
          label="Total"
          value={data ? String(data.total) : "—"}
          active={filter === "ALL"}
          onClick={() => setFilter("ALL")}
        />
        <FeedbackStatCard
          icon={<Inbox className="h-4 w-4 text-vg-brass" />}
          label="Unread"
          value={String(unreadCount)}
          active={filter === "UNREAD"}
          onClick={() => setFilter("UNREAD")}
        />
        <FeedbackStatCard
          icon={<ThumbsUp className="h-4 w-4 text-vg-mint" />}
          label="Loved"
          value={String(enjoyedCounts.YES)}
          active={filter === "YES"}
          onClick={() => setFilter("YES")}
        />
        <FeedbackStatCard
          icon={<RotateCcw className="h-4 w-4 text-vg-mint" />}
          label="Would Return"
          value={String(returnCounts.YES)}
        />
        <FeedbackStatCard
          icon={<ThumbsDown className="h-4 w-4 text-vg-accent" />}
          label="Not Really"
          value={String(enjoyedCounts.NO)}
          active={filter === "NO"}
          onClick={() => setFilter("NO")}
          className="col-span-2 sm:col-span-1"
        />
      </section>

      <section className="board-tray overflow-hidden">
        <div className="p-4 border-b border-vg-line flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-vg-defense" />
              <h2 className="font-display text-sm font-extrabold uppercase tracking-wider text-vg-ink">
                Feedback ({items.length})
              </h2>
            </div>

            {unreadCount > 0 && (
              <button
                type="button"
                disabled={isMarkingAll}
                onClick={() => void handleMarkAllRead()}
                className="token-btn-surface min-h-8 px-3 py-1 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                <span>Mark all read</span>
              </button>
            )}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-2.5 border-t border-vg-line/60">
            <div className="flex items-center gap-1 p-1 rounded-lg bg-vg-well border border-vg-line overflow-x-auto max-w-full">
              {FILTER_OPTIONS.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setFilter(option.id)}
                  className={cn(
                    "px-2.5 py-1 rounded-md text-[11px] font-display font-bold uppercase tracking-wider transition cursor-pointer whitespace-nowrap shrink-0 inline-flex items-center gap-1.5",
                    filter === option.id
                      ? "bg-vg-accent text-[#FAF7F0]"
                      : "text-vg-ink-muted hover:text-vg-ink",
                  )}
                >
                  <span>{option.label}</span>
                  {option.id === "UNREAD" && unreadCount > 0 && (
                    <span
                      className={cn(
                        "font-mono text-[10px] font-bold px-1.5 py-0.5 rounded-full tabular-nums leading-none",
                        filter === "UNREAD"
                          ? "bg-[#FAF7F0]/20 text-[#FAF7F0]"
                          : "bg-vg-accent/15 text-vg-accent",
                      )}
                    >
                      {unreadCount}
                    </span>
                  )}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-auto">
              <Search className="h-3.5 w-3.5 text-vg-ink-muted absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search player or message..."
                className="pl-8 pr-3 h-8 rounded-lg bg-vg-well border border-vg-line text-xs text-vg-ink placeholder:text-vg-ink-muted outline-none focus:border-vg-accent w-full sm:w-64"
              />
            </div>
          </div>
        </div>

        <div className="hidden md:grid md:grid-cols-[180px_minmax(0,1fr)_auto] gap-5 px-5 py-2.5 bg-vg-rail/80 border-b border-vg-line text-[10px] font-display font-bold uppercase tracking-wider text-vg-ink-muted">
          <span>Player</span>
          <span>Feedback</span>
          <span className="text-right min-w-[164px]">Actions</span>
        </div>

        {items.length === 0 ? (
          <div className="px-6 py-12 text-center text-sm text-vg-ink-muted flex flex-col items-center gap-3">
            <MessageSquare className="h-6 w-6 opacity-50" />
            <span>
              {filter === "UNREAD" && !search.trim()
                ? "All caught up — no unread feedback."
                : hasActiveSearchOrFilter
                  ? "No feedback matches your current filters."
                  : "No feedback submitted yet."}
            </span>
            {hasActiveSearchOrFilter && (
              <button
                type="button"
                onClick={() => {
                  setFilter("ALL");
                  setSearch("");
                }}
                className="token-btn-surface px-3 py-1.5 text-xs font-semibold cursor-pointer"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-vg-line">
            {items.map((item) => {
              const primaryBadge = item.category
                ? CATEGORY_BADGE[item.category]
                : item.enjoyed
                  ? ENJOYED_BADGE[item.enjoyed]
                  : null;
              const returnLabel = item.wouldReturn
                ? RETURN_LABEL[item.wouldReturn]
                : null;
              const isUnread = !item.seenAt;

              return (
                <article
                  key={item.id}
                  className={cn(
                    "p-4 sm:px-5 sm:py-4 flex flex-col md:grid md:grid-cols-[180px_minmax(0,1fr)_auto] md:items-start gap-3 md:gap-5 transition",
                    isUnread
                      ? "bg-vg-surface-alt/35"
                      : "hover:bg-vg-surface-alt/20",
                  )}
                >
                  <div className="flex items-center justify-between gap-2 md:flex-col md:items-start md:gap-1 min-w-0">
                    <div className="flex items-center gap-2 min-w-0">
                      {isUnread && (
                        <span
                          aria-label="Unread"
                          className="h-2 w-2 rounded-full bg-vg-accent shrink-0"
                        />
                      )}
                      <span className="text-sm font-semibold text-vg-ink truncate">
                        {item.userName}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 md:flex-col md:items-start md:gap-1 shrink-0">
                      <time className="text-[11px] font-mono text-vg-ink-muted tabular-nums">
                        {formatDate(item.createdAt)}
                      </time>
                      {item.repliedAt && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-vg-mint">
                          <CheckCheck className="h-3.5 w-3.5" />
                          <span>Replied</span>
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="min-w-0">
                    {item.message ? (
                      <p className="text-sm text-vg-ink leading-relaxed break-words whitespace-pre-wrap max-w-[70ch]">
                        {item.message}
                      </p>
                    ) : (
                      <p className="text-sm text-vg-ink-muted italic">
                        Rating only — no written note.
                      </p>
                    )}

                    {(primaryBadge || returnLabel) && (
                      <div className="flex flex-wrap items-center gap-1.5 mt-2">
                        {primaryBadge && (
                          <span
                            className={cn(
                              "px-2 py-0.5 rounded-full border text-[11px] font-semibold",
                              primaryBadge.className,
                            )}
                          >
                            {primaryBadge.label}
                          </span>
                        )}
                        {returnLabel && (
                          <span className="px-2 py-0.5 rounded-full border border-vg-line bg-vg-well text-[11px] font-medium text-vg-ink-soft">
                            {returnLabel}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-end gap-2 md:min-w-[164px] pt-1 md:pt-0 shrink-0">
                    {isUnread && (
                      <button
                        type="button"
                        disabled={markingId === item.id}
                        onClick={() => void handleMarkRead(item.id)}
                        className="min-h-8 px-3 py-1.5 rounded-lg border border-vg-line bg-vg-well text-vg-ink-soft hover:text-vg-ink hover:border-vg-line-strong text-xs font-semibold inline-flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50"
                      >
                        <Check className="h-3.5 w-3.5" />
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
                        className="min-h-8 px-3 py-1.5 rounded-lg border border-vg-brass/45 bg-vg-brass/15 text-vg-brass hover:bg-vg-brass hover:text-[#1D1E20] text-xs font-semibold inline-flex items-center gap-1.5 transition cursor-pointer"
                      >
                        <Reply className="h-3.5 w-3.5" />
                        <span>Reply</span>
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <AdminSendMessageModal
        recipient={messageRecipient}
        onClose={() => setMessageRecipient(null)}
        onSent={onRetry}
      />
    </div>
  );
}

function FeedbackStatCard({
  icon,
  label,
  value,
  active,
  onClick,
  className,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  active?: boolean;
  onClick?: () => void;
  className?: string;
}) {
  const baseClass = cn(
    "board-tray p-3.5 flex flex-col gap-1.5 text-left transition",
    onClick && "cursor-pointer hover:border-vg-line-strong",
    active && "ring-1 ring-vg-accent border-vg-accent/60",
    className,
  );

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={baseClass}>
        <div className="flex items-center gap-1.5 text-[10px] font-display font-bold uppercase tracking-wider text-vg-ink-muted">
          {icon}
          <span>{label}</span>
        </div>
        <span className="font-mono text-lg font-bold text-vg-ink tabular-nums leading-none">
          {value}
        </span>
      </button>
    );
  }

  return (
    <div className={baseClass}>
      <div className="flex items-center gap-1.5 text-[10px] font-display font-bold uppercase tracking-wider text-vg-ink-muted">
        {icon}
        <span>{label}</span>
      </div>
      <span className="font-mono text-lg font-bold text-vg-ink tabular-nums leading-none">
        {value}
      </span>
    </div>
  );
}
