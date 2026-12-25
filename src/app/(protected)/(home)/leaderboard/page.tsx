import { headers as getHeaders } from "next/headers";
import { auth } from "@/lib/auth";
import { getLeaderboardData } from "@/services/leaderboard";
import { LeaderboardClient } from "./_components/LeaderboardClient";

export default async function LeaderboardPage() {
  const [session, data] = await Promise.all([
    auth.api.getSession({ headers: await getHeaders() }),
    getLeaderboardData(),
  ]);

  return (
    <LeaderboardClient
      data={data}
      currentUserId={session?.user?.id}
      isAnonymous={Boolean(session?.user?.isAnonymous)}
    />
  );
}
