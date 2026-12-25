"use client";

import { Check, X, HelpCircle, Target, Trophy } from "lucide-react";
import { cn } from "@/lib/utils";
import { TimelineEvent } from "../_hooks/useResultData";

interface ResultTimelineSidebarProps {
  timeline: TimelineEvent[];
  userName: string;
  oppName: string;
  emptyNote?: string;
}

export function ResultTimelineSidebar({
  timeline,
  userName,
  oppName,
  emptyNote = "No timeline events recorded.",
}: ResultTimelineSidebarProps) {
  return (
    <div className="board-tray p-4 flex flex-col h-full overflow-hidden">
      <h4 className="font-display text-xs font-extrabold uppercase tracking-wider text-vg-ink-muted mb-3 shrink-0">
        Match Log
      </h4>

      <div className="flex-1 overflow-y-auto pr-1 relative pl-1.5 min-h-[220px] bg-vg-canvas/50 border border-vg-line/70 rounded-lg p-2.5">
        {timeline.length === 0 ? (
          <div className="h-full min-h-[180px] flex items-center justify-center text-center px-4 text-xs text-vg-ink-muted">
            {emptyNote}
          </div>
        ) : (
          <>
            <div className="absolute left-[19px] top-3 bottom-3 w-[2px] bg-vg-line" />

            <div className="space-y-2.5 relative">
              {timeline.map((event) => (
                <div key={event.id} className="flex items-start gap-2.5 text-xs">
                  <div
                    className={cn(
                      "h-6 w-6 rounded-full flex items-center justify-center shrink-0 mt-0.5 z-10",
                      event.kind === "asked" && "bg-[#7D6FD6] text-[#FAF7F0]",
                      event.kind === "answered-yes" && "bg-[#147555] text-[#FAF7F0]",
                      event.kind === "answered-no" && "bg-[#D6363F] text-[#FAF7F0]",
                      event.kind === "guessed" && "bg-[#E5A93C] text-[#1D1E20]",
                      event.kind === "system-win" && "bg-[#147555] text-[#FAF7F0]",
                      event.kind === "system-lose" && "bg-[#D6363F] text-[#FAF7F0]",
                    )}
                  >
                    {event.kind === "asked" && <HelpCircle className="h-3.5 w-3.5" />}
                    {event.kind === "answered-yes" && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                    {event.kind === "answered-no" && <X className="h-3.5 w-3.5 stroke-[3]" />}
                    {event.kind === "guessed" && <Target className="h-3.5 w-3.5" />}
                    {(event.kind === "system-win" || event.kind === "system-lose") && (
                      <Trophy className="h-3.5 w-3.5" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0 bg-vg-surface-alt/55 border border-vg-line p-2.5 rounded-xs">
                    <div className="flex items-center justify-between text-[11px] text-vg-ink-muted font-display font-bold mb-0.5">
                      <span className="uppercase tracking-wider truncate">
                        {event.actor === "you"
                          ? userName
                          : event.actor === "opponent"
                            ? oppName
                            : "System"}
                        {event.kind === "asked" && " asked"}
                        {event.kind === "answered-yes" && " answered"}
                        {event.kind === "answered-no" && " answered"}
                        {event.kind === "guessed" && " guessed"}
                      </span>
                      <span className="tabular-nums font-mono text-vg-ink-muted shrink-0">
                        {event.time}
                      </span>
                    </div>
                    <p
                      className={cn(
                        "text-xs font-semibold leading-normal",
                        event.kind === "answered-yes" && "text-vg-mint font-bold",
                        event.kind === "answered-no" && "text-[#FF4655] font-bold",
                        event.kind === "system-win" && "text-vg-mint font-bold",
                        event.kind === "system-lose" && "text-[#FF4655] font-bold",
                        event.kind !== "answered-yes" &&
                          event.kind !== "answered-no" &&
                          event.kind !== "system-win" &&
                          event.kind !== "system-lose" &&
                          "text-vg-ink",
                      )}
                    >
                      {event.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
