"use server";

import { headers as getHeaders } from "next/headers";
import { auth } from "@/lib/auth";
import { logger } from "@/lib/logger";
import type { UserCareerStats } from "@/lib/stats/userStats";
import { getUserCareerStats } from "@/services/userStats";

export async function getMyCareerStatsAction(): Promise<{
  success: boolean;
  data?: UserCareerStats;
  error?: string;
}> {
  const requestHeaders = await getHeaders();
  const session = await auth.api.getSession({ headers: requestHeaders });
  if (!session?.user?.id) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    const stats = await getUserCareerStats(session.user.id);
    if (!stats) {
      return { success: false, error: "User not found" };
    }
    return { success: true, data: stats };
  } catch (err) {
    logger.error({ err, userId: session.user.id }, "Failed to fetch career stats");
    return { success: false, error: "Failed to load career stats" };
  }
}
