"use client";

import Link from "next/link";
import { Trophy, Swords, ArrowRight } from "lucide-react";

export default function LeaderboardPage() {
  return (
    <div className="relative min-h-full w-full bg-protocol-grid text-vg-ink flex flex-col font-body">
      <div className="relative z-10 flex-1 max-w-5xl w-full mx-auto px-4 py-16 flex flex-col items-center justify-center text-center my-auto">
        <div className="flex flex-col items-center justify-center space-y-6">
          <div className="h-16 w-16 rounded-xs border-2 border-vg-line-strong bg-vg-surface flex items-center justify-center text-amber-500">
            <Trophy className="h-8 w-8" />
          </div>

          <div className="space-y-3">
            <h1 className="font-valorant text-4xl sm:text-6xl font-black tracking-wider text-vg-ink uppercase">
              Global <span className="text-[#FF4655]">Leaderboards</span>
            </h1>
            <div className="inline-flex items-center gap-2 px-5 py-2 rounded-xs border-2 border-vg-line-strong bg-vg-surface font-valorant text-sm sm:text-base font-extrabold text-amber-600 dark:text-amber-400 tracking-[0.2em] uppercase">
              Coming Soon
            </div>
          </div>

          <div className="pt-4">
            <Link
              href="/lobby"
              className="inline-flex items-center gap-2.5 px-7 py-3 bg-[#FF4655] hover:bg-[#e03847] text-white font-display text-xs font-bold uppercase tracking-wider rounded-xs transition cursor-pointer"
            >
              <Swords className="h-4 w-4" />
              <span>Return to Lobby</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
