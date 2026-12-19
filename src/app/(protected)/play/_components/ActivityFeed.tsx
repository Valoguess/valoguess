"use client";

import { useEffect, useRef, useState } from "react";
import { Check, X, HelpCircle, ArrowRight, Wifi, WifiOff } from "lucide-react";
import { ActivityEntry } from "@/lib/data";
import { socket } from "@/socket";
import { cn } from "@/lib/utils";

function EntryIcon({ kind }: { kind: ActivityEntry["kind"] }) {
  if (kind === "answered-yes")
    return (
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xs bg-vg-mint text-white dark:text-[#0F1923]">
        <Check className="h-3.5 w-3.5" strokeWidth={3} />
      </span>
    );
  if (kind === "answered-no")
    return (
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xs bg-[#FF4655] text-white">
        <X className="h-3.5 w-3.5" strokeWidth={3} />
      </span>
    );
  if (kind === "prompt")
    return (
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xs bg-[#0F1923] text-white">
        <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.5} />
      </span>
    );
  return (
    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xs bg-[#6D5CE7] text-white">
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
        : "System";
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
    <div className="flex h-full flex-col rounded-xs border-2 border-vg-line-strong bg-vg-surface text-vg-ink">
      <div className="flex items-center justify-between border-b-2 border-vg-line-strong bg-[#0F1923] text-white px-4 py-3">
        <span className="font-valorant text-xs font-extrabold uppercase tracking-widest">
          Match Log
        </span>
        <span className="font-mono text-xs text-[#3CF2C4] uppercase tabular-nums">
          {entries.length} events
        </span>
      </div>

      <div ref={listRef} className="flex-1 space-y-2 overflow-y-auto p-3">
        {entries.length === 0 ? (
          <div className="h-full min-h-[140px] flex flex-col items-center justify-center text-center px-4 text-vg-ink-muted">
            <HelpCircle className="h-6 w-6 mb-2 opacity-35" />
            <p className="text-xs font-body">
              Questions and answers appear here live as the duel unfolds.
            </p>
          </div>
        ) : (
          entries.map((e) => (
            <div
              key={e.id}
              className={cn(
                "flex items-start gap-2.5 rounded-xs p-2.5 border",
                e.kind === "answered-yes" && "border-vg-mint/30 bg-vg-mint-bg",
                e.kind === "answered-no" && "border-[#FF4655]/30 bg-[#FF4655]/5",
                e.kind !== "answered-yes" &&
                  e.kind !== "answered-no" &&
                  "border-vg-line bg-vg-surface-alt/45",
              )}
            >
              <EntryIcon kind={e.kind} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-display font-bold uppercase tracking-wider text-vg-ink-muted truncate">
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
                    e.kind === "answered-no" && "text-[#FF4655] font-bold",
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

      <div className="border-t-2 border-vg-line px-4 py-2.5 bg-vg-surface-alt/60 flex items-center gap-2 text-xs font-display font-bold uppercase tracking-wider">
        {isConnected ? (
          <>
            <Wifi className="h-3.5 w-3.5 text-vg-mint" />
            <span className="text-vg-mint">Live Sync Active</span>
          </>
        ) : (
          <>
            <WifiOff className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
            <span className="text-amber-600 dark:text-amber-400 dark:text-amber-400">Reconnecting...</span>
          </>
        )}
      </div>
    </div>
  );
}
