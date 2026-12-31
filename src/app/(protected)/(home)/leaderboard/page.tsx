import { Suspense } from "react";
import { headers as getHeaders } from "next/headers";
import { connection } from "next/server";
import { auth } from "@/lib/auth";
import { getUtcDateKey } from "@/lib/solo/prng";
import {
  getGuestLeaderboardEntry,
  getLeaderboardData,
} from "@/services/leaderboard";
import {
  getDailyLeaderboard,
  getGuestDailyEntries,
} from "@/services/soloDaily";
import {
  getEndlessLeaderboard,
  getEndlessOverallLeaderboard,
  getGuestEndlessEntries,
} from "@/services/soloEndless";
import { LeaderboardClient } from "./_components/LeaderboardClient";

export const instant = false;

function LeaderboardLoadingShell() {
  return (
    <div className="relative min-h-full w-full bg-tabletop text-vg-ink font-body">
      <div className="max-w-5xl w-full mx-auto px-3 sm:px-6 py-6 sm:py-8 flex flex-col gap-5">
        <div className="h-16 w-64 rounded-xl bg-vg-surface border border-vg-line animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="h-24 rounded-xl bg-vg-surface border border-vg-line animate-pulse"
            />
          ))}
        </div>
        <div className="h-10 w-full max-w-lg rounded-xl bg-vg-surface border border-vg-line animate-pulse" />
        <div className="board-tray h-72 w-full animate-pulse" />
      </div>
    </div>
  );
}

async function LeaderboardContent() {
  await connection();
  const requestHeaders = await getHeaders();
  const dateKey = getUtcDateKey();
  const [
    session,
    data,
    dailyCasefile,
    dailyImposter,
    endlessOverall,
    endlessImposter,
    endlessMapCallouts,
    endlessAbilityBlitz,
    endlessKillOrTag,
  ] = await Promise.all([
    auth.api.getSession({ headers: requestHeaders }),
    getLeaderboardData(),
    getDailyLeaderboard("DAILY_CASEFILE", dateKey, 25),
    getDailyLeaderboard("DAILY_IMPOSTER", dateKey, 25),
    getEndlessOverallLeaderboard(25),
    getEndlessLeaderboard(25, "IMPOSTER_ENDLESS"),
    getEndlessLeaderboard(25, "MAP_CALLOUTS"),
    getEndlessLeaderboard(25, "ABILITY_BLITZ"),
    getEndlessLeaderboard(25, "KILL_OR_TAG"),
  ]);

  const isAnonymous = Boolean(session?.user?.isAnonymous);
  const [guestEntry, guestEndless, guestDaily] =
    isAnonymous && session?.user?.id
      ? await Promise.all([
          getGuestLeaderboardEntry(session.user.id),
          getGuestEndlessEntries(session.user.id),
          getGuestDailyEntries(session.user.id, dateKey),
        ])
      : [null, null, null];

  return (
    <LeaderboardClient
      data={data}
      currentUserId={session?.user?.id}
      isAnonymous={isAnonymous}
      guestEntry={guestEntry}
      guestEndless={guestEndless}
      guestDaily={guestDaily}
      dailyData={{
        dateKey,
        casefile: dailyCasefile,
        imposter: dailyImposter,
      }}
      endlessOverallData={endlessOverall}
      endlessData={{
        IMPOSTER_ENDLESS: endlessImposter,
        MAP_CALLOUTS: endlessMapCallouts,
        ABILITY_BLITZ: endlessAbilityBlitz,
        KILL_OR_TAG: endlessKillOrTag,
      }}
    />
  );
}

export default function LeaderboardPage() {
  return (
    <Suspense fallback={<LeaderboardLoadingShell />}>
      <LeaderboardContent />
    </Suspense>
  );
}
