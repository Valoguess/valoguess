import { Suspense } from "react";
import { headers as getHeaders } from "next/headers";
import { auth } from "@/lib/auth";
import { getUtcDateKey } from "@/lib/solo/prng";
import {
  getGuestLeaderboardEntry,
  getLeaderboardData,
} from "@/services/leaderboard";
import { getDailyLeaderboard } from "@/services/soloDaily";
import { getEndlessLeaderboard } from "@/services/soloEndless";
import { LeaderboardClient } from "./_components/LeaderboardClient";

export default async function LeaderboardPage() {
  const requestHeaders = await getHeaders();
  const dateKey = getUtcDateKey();
  const [
    session,
    data,
    dailyCasefile,
    dailyImposter,
    endlessImposter,
    endlessMapCallouts,
    endlessAbilityBlitz,
    endlessKillOrTag,
  ] = await Promise.all([
    auth.api.getSession({ headers: requestHeaders }),
    getLeaderboardData(),
    getDailyLeaderboard("DAILY_CASEFILE", dateKey, 25),
    getDailyLeaderboard("DAILY_IMPOSTER", dateKey, 25),
    getEndlessLeaderboard(25, "IMPOSTER_ENDLESS"),
    getEndlessLeaderboard(25, "MAP_CALLOUTS"),
    getEndlessLeaderboard(25, "ABILITY_BLITZ"),
    getEndlessLeaderboard(25, "KILL_OR_TAG"),
  ]);

  const isAnonymous = Boolean(session?.user?.isAnonymous);
  const guestEntry =
    isAnonymous && session?.user?.id
      ? await getGuestLeaderboardEntry(session.user.id)
      : null;

  return (
    <Suspense fallback={null}>
      <LeaderboardClient
        data={data}
        currentUserId={session?.user?.id}
        isAnonymous={isAnonymous}
        guestEntry={guestEntry}
        dailyData={{
          dateKey,
          casefile: dailyCasefile,
          imposter: dailyImposter,
        }}
        endlessData={{
          IMPOSTER_ENDLESS: endlessImposter,
          MAP_CALLOUTS: endlessMapCallouts,
          ABILITY_BLITZ: endlessAbilityBlitz,
          KILL_OR_TAG: endlessKillOrTag,
        }}
      />
    </Suspense>
  );
}
