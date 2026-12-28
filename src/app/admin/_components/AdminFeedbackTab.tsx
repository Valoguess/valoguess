"use client";

import { useState } from "react";
import { MessageSquare } from "lucide-react";
import type { AdminFeedbackData, AdminFeedbackItem } from "@/actions/admin";
import { cn } from "@/lib/utils";

type EnjoyedFilter = "ALL" | AdminFeedbackItem["enjoyed"];

const ENJOYED_BADGE: Record<
  AdminFeedbackItem["enjoyed"],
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
  AdminFeedbackItem["wouldReturn"],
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
  const items = (data?.items ?? []).filter((item) =>
    filter === "ALL" ? true : item.enjoyed === filter,
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 flex-1 max-w-2xl">
          <div className="board-tray px-3.5 py-2.5">
            <div className="text-[11px] font-semibold text-vg-ink-muted">Total</div>
            <div className="font-display text-xl font-black tabular-nums text-vg-ink">
              {data?.total ?? 0}
            </div>
          </div>
          <div className="board-tray px-3.5 py-2.5">
            <div className="text-[11px] font-semibold text-vg-mint">Liked ValoGuess</div>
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

        <div className="flex items-center gap-1 p-1 rounded-xl bg-vg-well border border-vg-line">
          {(["ALL", "YES", "OKAY", "NO"] as EnjoyedFilter[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-display font-bold uppercase tracking-wider transition cursor-pointer",
                filter === key
                  ? "bg-vg-surface text-vg-ink border border-vg-line-strong"
                  : "text-vg-ink-muted hover:text-vg-ink border border-transparent",
              )}
            >
              {key === "ALL"
                ? "All"
                : key === "YES"
                  ? "Loved"
                  : key === "OKAY"
                    ? "Okay"
                    : "No"}
            </button>
          ))}
        </div>
      </div>

      <div className="board-tray overflow-hidden">
        {items.length === 0 ? (
          <div className="p-10 text-center text-sm text-vg-ink-muted flex flex-col items-center gap-2">
            <MessageSquare className="h-6 w-6 opacity-50" />
            <span>No feedback submitted yet.</span>
          </div>
        ) : (
          <div className="divide-y divide-vg-line">
            {items.map((item) => {
              const enjoyedBadge = ENJOYED_BADGE[item.enjoyed];
              const returnBadge = RETURN_BADGE[item.wouldReturn];
              return (
                <div key={item.id} className="p-4 flex flex-col gap-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={cn(
                          "px-2 py-0.5 rounded-md border text-[11px] font-display font-extrabold uppercase tracking-wide",
                          enjoyedBadge.className,
                        )}
                      >
                        {enjoyedBadge.label}
                      </span>
                      <span
                        className={cn(
                          "px-2 py-0.5 rounded-md border text-[11px] font-semibold",
                          returnBadge.className,
                        )}
                      >
                        {returnBadge.label}
                      </span>
                      <span className="text-xs font-bold text-vg-ink">
                        {item.userName}
                      </span>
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
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
