"use client";

import Link from "next/link";
import { Trophy, Swords, ArrowRight } from "lucide-react";

export default function LeaderboardPage() {
  return (
    <div className="relative min-h-full w-full bg-tabletop text-vg-ink flex flex-col font-body">
      <div className="relative z-10 flex-1 max-w-4xl w-full mx-auto px-4 py-12 flex flex-col items-center justify-center my-auto">
        <div className="board-tray w-full max-w-xl p-8 sm:p-12 flex flex-col items-center text-center gap-6">
          <div className="tile-well h-16 w-16 flex items-center justify-center text-vg-brass border border-vg-line">
            <Trophy className="h-8 w-8" />
          </div>

          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#E5A93C] text-[#1D1E20] font-display text-[11px] font-extrabold tracking-widest uppercase">
              Coming Soon
            </div>
            <h1 className="font-display text-3xl sm:text-5xl font-black tracking-tight text-vg-ink">
              Global <span className="text-vg-accent">Leaderboards</span>
            </h1>
            <p className="text-sm text-vg-ink-muted max-w-sm mx-auto leading-relaxed">
              Seasonal standings and win streaks across Guess the Agent and Callouts are on the way.
            </p>
          </div>

          <Link
            href="/lobby"
            className="token-btn-red inline-flex items-center gap-2.5 px-6 py-3 font-display text-xs font-extrabold uppercase tracking-wider transition hover:brightness-105 active:translate-y-0.5 cursor-pointer"
          >
            <Swords className="h-4 w-4" />
            <span>Back to Lobby</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
