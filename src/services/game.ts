import { db } from "@/db";
import { cacheLife, cacheTag } from "next/cache";

interface HistoryCursor {
  endedAt: Date;
  gameId: string;
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function getPlayerGameHistory(
  userId: string,
  limit = 20,
  cursor?: HistoryCursor,
) {
  "use cache";
  cacheTag("match-history", `user-match-history-${userId}`);
  cacheLife("minutes");

  const pageSize = Math.min(Math.max(limit, 1), 50);

  const rows = await db.query.game.findMany({
    where: cursor
      ? {
          AND: [
            { players: { userId } },
            { endedAt: { isNotNull: true } },
            {
              OR: [
                { endedAt: { lt: cursor.endedAt } },
                {
                  AND: [
                    { endedAt: { eq: cursor.endedAt } },
                    { id: { lt: cursor.gameId } },
                  ],
                },
              ],
            },
          ],
        }
      : {
          AND: [
            { players: { userId } },
            { endedAt: { isNotNull: true } },
          ],
        },

    columns: {
      id: true,
      mode: true,
      startedAt: true,
      endedAt: true,
      summary: true,
    },

    with: {
      players: {
        columns: {
          userId: true,
          name: true,
          image: true,
          outcome: true,
          placement: true,
          score: true,
          details: true,
          teamId: true,
        },
      },

      teams: {
        columns: {
          id: true,
          name: true,
          outcome: true,
          placement: true,
        },
      },
    },

    orderBy: (game, { desc }) => [desc(game.endedAt), desc(game.id)],

    limit: pageSize + 1,
  });

  const hasMore = rows.length > pageSize;
  const items = rows.slice(0, pageSize);
  const last = items.at(-1);

  return {
    items,
    nextCursor:
      hasMore && last
        ? {
            endedAt: last.endedAt,
            gameId: last.id,
          }
        : null,
  };
}

export async function getPlayerMatchById(gameId: string, userId: string) {
  if (!UUID_REGEX.test(gameId)) {
    return null;
  }

  const row = await db.query.game.findFirst({
    where: {
      id: gameId,
    },
    columns: {
      id: true,
      mode: true,
      settings: true,
      summary: true,
      startedAt: true,
      endedAt: true,
      createdAt: true,
    },
    with: {
      players: {
        columns: {
          userId: true,
          name: true,
          image: true,
          outcome: true,
          placement: true,
          score: true,
          details: true,
          teamId: true,
        },
      },
    },
  });

  if (!row) {
    return null;
  }

  if (!row.players.some((player) => player.userId === userId)) {
    return null;
  }

  return row;
}
