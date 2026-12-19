"use client";

import { Check, X, HelpCircle, Target, Trophy } from "lucide-react";
import { cn } from "@/lib/utils";
import { TimelineEvent } from "../_hooks/useResultData";

interface ResultTimelineSidebarProps {
  timeline: TimelineEvent[];
  userName: string;
  oppName: string;
}

export function ResultTimelineSidebar({
  timeline,
  userName,
  oppName,
}: ResultTimelineSidebarProps) {
  return (
    <div className="rounded-xs border-2 border-vg-line-strong bg-vg-surface p-4 flex flex-col h-full overflow-hidden">
      <h4 className="font-valorant text-xs font-extrabold uppercase tracking-wider text-vg-ink mb-3 shrink-0">
        Match Timeline
      </h4>

      <div className="flex-1 overflow-y-auto pr-1 relative pl-1.5 min-h-0">
        <div className="absolute left-[15px] top-2 bottom-2 w-[2px] bg-vg-line" />

        <div className="space-y-2.5 relative">
          {timeline.map((event) => (
            <div key={event.id} className="flex items-start gap-2.5 text-xs">
              <div
                className={cn(
                  "h-6 w-6 rounded-xs flex items-center justify-center shrink-0 mt-0.5 border border-vg-line-strong z-10",
                  event.kind === "asked" && "bg-[#6D5CE7] text-white",
                  event.kind === "answered-yes" && "bg-vg-mint text-white dark:text-[#0F1923]",
                  event.kind === "answered-no" && "bg-[#FF4655] text-white",
                  event.kind === "guessed" && "bg-amber-400 text-[#0F1923]",
                  event.kind === "system-win" && "bg-vg-mint text-white dark:text-[#0F1923]",
                  event.kind === "system-lose" && "bg-[#FF4655] text-white",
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
      </div>
    </div>
  );
}
