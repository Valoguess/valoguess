"use server";

import { updateTag } from "next/cache";
import { headers as getHeaders } from "next/headers";
import { auth } from "@/lib/auth";
import { getPlayerGameHistory } from "@/services/game";
import { logger } from "@/lib/logger";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export interface MatchHistoryCursor {
  endedAt: string;
  gameId: string;
}

export async function getMatchHistoryAction(
  cursor?: MatchHistoryCursor,
  limit = 10,
) {
  try {
    const headers = await getHeaders();
    const session = await auth.api.getSession({ headers });
    const currUser = session?.user;

    if (!currUser?.id) {
      return { success: false, error: "Unauthorized" };
    }

    const safeLimit = Number.isFinite(limit)
      ? Math.min(Math.max(Math.trunc(limit), 1), 50)
      : 10;

    let parsedCursor: { endedAt: Date; gameId: string } | undefined;
    if (cursor) {
      if (
        typeof cursor.gameId !== "string" ||
        !UUID_REGEX.test(cursor.gameId.trim())
      ) {
        return { success: false, error: "Invalid cursor" };
      }
      const endedAt = new Date(cursor.endedAt);
      if (Number.isNaN(endedAt.getTime())) {
        return { success: false, error: "Invalid cursor" };
      }
      parsedCursor = {
        endedAt,
        gameId: cursor.gameId.trim(),
      };
    }

    const data = await getPlayerGameHistory(currUser.id, safeLimit, parsedCursor);

    const serializedItems = data.items.map((item) => ({
      ...item,
      startedAt: item.startedAt ? new Date(item.startedAt).toISOString() : null,
      endedAt: item.endedAt ? new Date(item.endedAt).toISOString() : null,
    }));

    const serializedNextCursor: MatchHistoryCursor | null =
      data.nextCursor && data.nextCursor.endedAt
        ? {
            endedAt: new Date(data.nextCursor.endedAt).toISOString(),
            gameId: data.nextCursor.gameId,
          }
        : null;

    return {
      success: true,
      data: {
        items: serializedItems,
        nextCursor: serializedNextCursor,
      },
    };
  } catch (err: unknown) {
    logger.error({ err }, "Failed to fetch match history");
    return {
      success: false,
      error: "Failed to fetch match history",
    };
  }
}

export async function revalidateMatchHistoryAction() {
  try {
    const headers = await getHeaders();
    const session = await auth.api.getSession({ headers });
    const currUser = session?.user;
    if (currUser?.id) {
      updateTag(`user-match-history-${currUser.id}`);
      return { success: true };
    }
    return { success: false, error: "Unauthorized" };
  } catch (err: unknown) {
    logger.error({ err }, "Failed to revalidate match history cache");
    return { success: false, error: "Failed to revalidate match history" };
  }
}
