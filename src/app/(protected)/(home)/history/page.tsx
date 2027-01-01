import { Suspense } from "react";
import { connection } from "next/server";
import { getMatchHistoryAction } from "@/actions/game";
import { getMyCareerStatsAction } from "@/actions/userStats";
import { HistoryClient } from "./_components/HistoryClient";
import type { MatchHistoryGame } from "./_components/MatchHistoryCard";

export const instant = false;

function HistoryLoadingShell() {
  return (
    <div className="relative min-h-full w-full bg-tabletop text-vg-ink flex flex-col font-body">
      <div className="relative z-10 flex-1 max-w-4xl w-full mx-auto px-4 py-6 sm:py-8 flex flex-col gap-5">
        <div className="board-tray h-44 w-full animate-pulse" />
        <div className="board-tray h-64 w-full animate-pulse" />
      </div>
    </div>
  );
}

async function HistoryContent() {
  await connection();
  const [statsRes, gamesRes] = await Promise.all([
    getMyCareerStatsAction(),
    getMatchHistoryAction(undefined, 15),
  ]);

  return (
    <HistoryClient
      initialStats={statsRes.success ? statsRes.data ?? null : null}
      initialStatsError={
        !statsRes.success ? statsRes.error || "Failed to load career stats" : null
      }
      initialGames={
        gamesRes.success && gamesRes.data
          ? (gamesRes.data.items as MatchHistoryGame[])
          : []
      }
      initialNextCursor={
        gamesRes.success && gamesRes.data ? gamesRes.data.nextCursor : null
      }
      initialGamesError={
        !gamesRes.success
          ? gamesRes.error || "Failed to load match history"
          : null
      }
    />
  );
}

export default function HistoryPage() {
  return (
    <Suspense fallback={<HistoryLoadingShell />}>
      <HistoryContent />
    </Suspense>
  );
}
