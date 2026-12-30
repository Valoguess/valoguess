import { headers as getHeaders } from "next/headers";
import { auth } from "@/lib/auth";
import {
  getGuestLeaderboardEntry,
  getLeaderboardData,
} from "@/services/leaderboard";
import { LeaderboardClient } from "./_components/LeaderboardClient";

export default async function LeaderboardPage() {
  const [session, data] = await Promise.all([
    auth.api.getSession({ headers: await getHeaders() }),
    getLeaderboardData(),
  ]);

  const isAnonymous = Boolean(session?.user?.isAnonymous);
  const guestEntry =
    isAnonymous && session?.user?.id
      ? await getGuestLeaderboardEntry(session.user.id)
      : null;

  return (
    <LeaderboardClient
      data={data}
      currentUserId={session?.user?.id}
      isAnonymous={isAnonymous}
      guestEntry={guestEntry}
    />
  );
}
