"use client";

import React, { useState, useEffect, useRef } from "react";
import { Shield, Lock, Clock, HelpCircle } from "lucide-react";
import { Agent, getAgentById } from "@/lib/data";
import { serverNow } from "@/socket/clock";

interface MatchIntroOverlayProps {
  secretAgentId?: string | null;
  userName?: string;
  opponentName?: string;
  gameStatus?: string;
  startingAt?: number;
  startingEndsAt?: number;
  onComplete: () => void;
  minDurationMs?: number;
}

export function MatchIntroOverlay({
  secretAgentId,
  userName = "You",
  opponentName = "Opponent",
  gameStatus = "STARTING",
  startingAt,
  startingEndsAt,
  onComplete,
}: MatchIntroOverlayProps) {
  const targetAgent: Agent = getAgentById(secretAgentId);

  const [now, setNow] = useState(() => serverNow());
  const initialEndsAtRef = useRef(serverNow() + 6000);
  const targetEndsAt =
    startingEndsAt ||
    (startingAt ? startingAt + 6000 : initialEndsAtRef.current);
  const secondsRemaining = Math.max(0, Math.ceil((targetEndsAt - now) / 1000));
  const minutes = Math.floor(secondsRemaining / 60);
  const seconds = secondsRemaining % 60;
  const formattedMinutes = String(minutes).padStart(2, "0");
  const formattedSeconds = String(seconds).padStart(2, "0");

  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    const timer = setInterval(() => setNow(serverNow()), 500);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (gameStatus === "PLAYING") {
      const timer = setTimeout(() => {
        onCompleteRef.current();
      }, 1000);
      return () => clearTimeout(timer);
    }

    const fallbackTimer = setTimeout(() => {
      onCompleteRef.current();
    }, 7000);
    return () => clearTimeout(fallbackTimer);
  }, [gameStatus]);

  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-between bg-tabletop text-vg-ink select-none overflow-hidden font-body">

      <div className="relative z-10 w-full pt-8 pb-4 flex flex-col items-center text-center">
        <div className="flex items-center gap-2 mb-1.5">
          <span className="h-2 w-2 rounded-full bg-vg-accent animate-ping" />
          <span className="text-[11px] font-display font-extrabold uppercase tracking-widest text-vg-accent">
            1v1 Tabletop Duel
          </span>
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-black tracking-tight text-vg-ink uppercase">
          Agent Assignment
        </h1>
        <p className="text-xs font-body text-vg-ink-muted mt-1">
          Deduce your rival&apos;s agent before they guess yours
        </p>
      </div>

      <div className="relative z-10 w-full max-w-5xl px-4 sm:px-6 flex items-center justify-center gap-4 sm:gap-8 md:gap-14 my-auto">
        <div className="flex flex-col items-center">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-xs font-display font-bold uppercase tracking-wider text-vg-mint">
              [YOU]
            </span>
            <span className="font-display font-bold text-sm sm:text-base text-vg-ink tracking-wider max-w-[140px] truncate uppercase">
              {userName}
            </span>
          </div>

          <div className="card-standee p-2 relative w-40 sm:w-56 md:w-64 aspect-[4/6] flex flex-col">
            <div className="relative w-full h-full rounded-lg overflow-hidden flex flex-col justify-between bg-[#080c14]">
            <div className="relative z-10 flex items-center justify-between p-3 bg-gradient-to-b from-black/80 to-transparent">
              <div className="flex items-center gap-1.5">
                <Shield className="h-3.5 w-3.5 text-mint" />
                <span className="text-xs font-mono font-bold tracking-wider uppercase text-mint truncate">
                  YOUR SECRET AGENT
                </span>
              </div>
              <span className="flex items-center gap-1 px-2 py-0.5 rounded-xs bg-mint/20 text-mint text-xs font-mono font-bold uppercase tracking-wider border border-mint/40">
                <Lock className="h-2.5 w-2.5" /> LOCKED
              </span>
            </div>

            <div className="absolute inset-0 z-0 overflow-hidden">
              <img
                src={targetAgent.bannerPath}
                alt={targetAgent.name}
                decoding="async"
                className="w-full h-full object-cover object-top"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent pointer-events-none" />
            </div>

            <div className="relative z-10 p-4 pt-6 bg-gradient-to-t from-black via-black/90 to-transparent flex flex-col items-center text-center">
              <div className="h-0.5 w-10 sm:w-12 bg-mint/60 mb-2" />
              <h2 className="font-valorant text-xl sm:text-2xl font-black uppercase text-white tracking-wider">
                {targetAgent.name}
              </h2>
              <span className="text-xs font-mono font-bold uppercase tracking-widest text-mint mt-1">
                {targetAgent.role}
              </span>
            </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center shrink-0">
          <div className="h-8 w-px bg-vg-line mb-3" />

          <div className="relative h-12 w-12 sm:h-16 sm:w-16 rounded-full border-2 border-vg-line-strong bg-[#0F1923] flex items-center justify-center shadow-lg">
            <span className="font-valorant text-base sm:text-xl font-black text-white leading-none">
              VS
            </span>
          </div>

          <div className="h-8 w-px bg-vg-line mt-3" />

          <div className="mt-3 flex flex-col items-center">
            <div className="board-tray flex items-center gap-1.5 px-3 py-1.5">
              <Clock className="h-3.5 w-3.5 text-vg-accent" />
              <span className="font-mono text-xs sm:text-sm font-bold text-vg-ink tabular-nums tracking-wider">
                {formattedMinutes}:{formattedSeconds}
              </span>
            </div>
            <span className="text-[11px] font-display font-bold uppercase tracking-widest text-vg-ink-muted mt-1">
              Round 1 in
            </span>
          </div>
        </div>

        <div className="flex flex-col items-center">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-xs font-display font-bold uppercase tracking-wider text-vg-accent">
              [RIVAL]
            </span>
            <span className="font-display font-bold text-sm sm:text-base text-vg-ink tracking-wider max-w-[140px] truncate uppercase">
              {opponentName}
            </span>
          </div>

          <div className="card-standee p-2 relative w-40 sm:w-56 md:w-64 aspect-[4/6] flex flex-col">
            <div className="relative w-full h-full rounded-lg bg-[#080a12] overflow-hidden flex flex-col justify-between">
            <div className="relative z-10 flex items-center justify-between p-3 bg-gradient-to-b from-black/80 to-transparent">
              <div className="flex items-center gap-1.5">
                <HelpCircle className="h-3.5 w-3.5 text-white/50" />
                <span className="text-xs font-mono font-bold tracking-wider uppercase text-white/50 truncate">
                  OPPONENT&apos;S AGENT
                </span>
              </div>
              <span className="px-2 py-0.5 rounded-xs bg-white/10 text-white/70 text-xs font-mono font-bold uppercase tracking-wider border border-white/15">
                HIDDEN
              </span>
            </div>

            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="font-valorant text-5xl sm:text-7xl font-black text-white/10 select-none">
                ?
              </span>
            </div>

            <div className="relative z-10 p-4 pt-6 bg-gradient-to-t from-black via-black/90 to-transparent flex flex-col items-center text-center">
              <div className="h-0.5 w-10 sm:w-12 bg-white/20 mb-2" />
              <h2 className="font-valorant text-lg sm:text-xl font-black uppercase text-white/70 tracking-wider">
                UNKNOWN
              </h2>
              <span className="text-xs font-mono uppercase tracking-widest text-white/40 mt-1">
                GUESS TO REVEAL
              </span>
            </div>
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-10 pb-8 flex flex-col items-center">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-vg-accent animate-ping" />
          <span className="font-mono text-xs font-bold text-vg-ink-soft tracking-widest uppercase">
            {gameStatus === "PLAYING"
              ? "MATCH STARTING..."
              : `MATCH STARTS IN ${formattedMinutes}:${formattedSeconds}`}
          </span>
        </div>
      </div>
    </div>
  );
}
