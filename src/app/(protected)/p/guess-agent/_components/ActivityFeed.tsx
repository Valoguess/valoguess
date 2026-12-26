"use client";

import { useEffect, useRef, useState } from "react";
import { Check, X, HelpCircle, ArrowRight } from "lucide-react";
import { ActivityEntry } from "@/lib/data";
import { socket } from "@/socket";
import { cn } from "@/lib/utils";

function EntryIcon({ kind }: { kind: ActivityEntry["kind"] }) {
  if (kind === "answered-yes")
    return (
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#147555] text-[#FAF7F0]">
        <Check className="h-3.5 w-3.5" strokeWidth={3} />
      </span>
    );
  if (kind === "answered-no")
    return (
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#D6363F] text-[#FAF7F0]">
        <X className="h-3.5 w-3.5" strokeWidth={3} />
      </span>
    );
  if (kind === "prompt")
    return (
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-vg-ink text-vg-canvas">
        <ArrowRight className="h-3 w-3" strokeWidth={2.5} />
      </span>
    );
  return (
    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#E5A93C] text-[#1D1E20]">
      <HelpCircle className="h-3.5 w-3.5" strokeWidth={2.5} />
    </span>
  );
}

function actorLabel(entry: ActivityEntry, userName: string, opponentName: string) {
  const who =
    entry.actor === "you"
      ? userName
      : entry.actor === "opponent"
        ? opponentName
        : "Table";
  switch (entry.kind) {
    case "asked":
      return `${who} asked`;
    case "answered-yes":
    case "answered-no":
      return `${who} answered`;
    case "prompt":
      return who;
  }
}

export function ActivityFeed({
  entries,
  userName = "You",
  opponentName = "Opponent",
}: {
  entries: ActivityEntry[];
  onSendCustomQuestion?: (text: string) => void;
  yourTurn?: boolean;
  userName?: string;
  opponentName?: string;
}) {
  const listRef = useRef<HTMLDivElement>(null);
  const [isConnected, setIsConnected] = useState<boolean>(socket.connected);

  useEffect(() => {
    const onConnect = () => setIsConnected(true);
    const onDisconnect = () => setIsConnected(false);
    setIsConnected(socket.connected);
    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
    };
  }, []);

  useEffect(() => {
    listRef.current?.scrollTo({
      top: listRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [entries.length]);

  return (
    <div className="flex h-full flex-col board-tray overflow-hidden text-vg-ink">
      <div className="flex items-center justify-between border-b border-vg-line bg-vg-surface-alt/70 px-4 py-3">
        <span className="font-display text-sm font-black tracking-tight text-vg-ink">
          Scorepad
        </span>
        <span className="font-mono text-xs text-vg-ink-muted tabular-nums">
          {entries.length} {entries.length === 1 ? "note" : "notes"}
        </span>
      </div>

      <div ref={listRef} className="flex-1 space-y-2 overflow-y-auto p-3 bg-notepad">
        {entries.length === 0 ? (
          <div className="h-full min-h-[140px] flex flex-col items-center justify-center text-center px-4 text-vg-ink-muted">
            <p className="text-xs font-body leading-relaxed">
              Questions and answers are jotted down here as you play.
            </p>
          </div>
        ) : (
          entries.map((e) => (
            <div
              key={e.id}
              className="flex items-start gap-2.5 py-2 border-b border-vg-line/70 last:border-0"
            >
              <EntryIcon kind={e.kind} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-vg-ink-muted truncate">
                    {actorLabel(e, userName, opponentName)}
                  </span>
                  <span className="text-[11px] font-mono tabular-nums text-vg-ink-muted shrink-0">
                    {e.time}
                  </span>
                </div>
                <span
                  className={cn(
                    "text-xs font-semibold leading-relaxed block mt-0.5",
                    e.kind === "answered-yes" && "text-vg-mint font-bold",
                    e.kind === "answered-no" && "text-vg-accent font-bold",
                    e.kind !== "answered-yes" &&
                      e.kind !== "answered-no" &&
                      "text-vg-ink",
                  )}
                >
                  {e.text}
                </span>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="border-t border-vg-line px-4 py-2 bg-vg-surface-alt/50 flex items-center gap-2 text-xs font-medium">
        <span
          className={cn(
            "h-2 w-2 rounded-full",
            isConnected ? "bg-vg-mint" : "bg-vg-brass animate-pulse",
          )}
        />
        <span className={isConnected ? "text-vg-ink-muted" : "text-vg-brass"}>
          {isConnected ? "Synced with rival" : "Reconnecting…"}
        </span>
      </div>
    </div>
  );
}
