import { and, eq, inArray, isNotNull, sql } from "drizzle-orm";
import { revalidateTag } from "next/cache";
import {
  db,
  feedback,
  game,
  gameAward,
  gamePlayer,
  notification,
  soloDailyAttempt,
  soloEndlessRun,
  user,
  userSettings,
} from "@/db";

export async function migrateAnonUser(guestId: string, userId: string) {
  await db.transaction(async (tx) => {
    const [permanentSettings] = await tx
      .select({ userId: userSettings.userId })
      .from(userSettings)
      .where(eq(userSettings.userId, userId))
      .limit(1);

    if (permanentSettings) {
      await tx.delete(userSettings).where(eq(userSettings.userId, guestId));
    } else {
      await tx
        .update(userSettings)
        .set({ userId })
        .where(eq(userSettings.userId, guestId));
    }

    await tx
      .update(game)
      .set({ hostId: userId })
      .where(eq(game.hostId, guestId));

    await tx
      .update(gameAward)
      .set({ recipientUserId: userId })
      .where(eq(gameAward.recipientUserId, guestId));

    await tx
      .update(feedback)
      .set({ userId })
      .where(eq(feedback.userId, guestId));

    const existingDedupeRows = await tx
      .select({ dedupeKey: notification.dedupeKey })
      .from(notification)
      .where(
        and(eq(notification.userId, userId), isNotNull(notification.dedupeKey)),
      );

    const existingDedupeKeys = existingDedupeRows
      .map((row) => row.dedupeKey)
      .filter((key): key is string => Boolean(key));

    if (existingDedupeKeys.length > 0) {
      await tx
        .delete(notification)
        .where(
          and(
            eq(notification.userId, guestId),
            inArray(notification.dedupeKey, existingDedupeKeys),
          ),
        );
    }

    await tx
      .update(notification)
      .set({ userId })
      .where(eq(notification.userId, guestId));

    await tx
      .delete(soloDailyAttempt)
      .where(
        and(
          eq(soloDailyAttempt.userId, guestId),
          sql`EXISTS (SELECT 1 FROM solo_daily_attempt s2 WHERE s2.user_id = ${userId} AND s2.mode = ${soloDailyAttempt.mode} AND s2.date_key = ${soloDailyAttempt.dateKey})`,
        ),
      );

    await tx
      .update(soloDailyAttempt)
      .set({ userId })
      .where(eq(soloDailyAttempt.userId, guestId));

    await tx
      .update(soloEndlessRun)
      .set({
        status: "FINISHED",
        completedAt: new Date(),
      })
      .where(
        and(
          eq(soloEndlessRun.userId, guestId),
          eq(soloEndlessRun.status, "IN_PROGRESS"),
          sql`EXISTS (SELECT 1 FROM solo_endless_run s2 WHERE s2.user_id = ${userId} AND s2.mode = ${soloEndlessRun.mode} AND s2.status = 'IN_PROGRESS')`,
        ),
      );

    await tx
      .update(soloEndlessRun)
      .set({ userId })
      .where(eq(soloEndlessRun.userId, guestId));

    await tx
      .delete(gamePlayer)
      .where(
        and(
          eq(gamePlayer.userId, guestId),
          sql`EXISTS (SELECT 1 FROM game_player gp2 WHERE gp2.game_id = ${gamePlayer.gameId} AND gp2.user_id = ${userId})`,
        ),
      );

    await tx
      .update(gamePlayer)
      .set({ userId })
      .where(eq(gamePlayer.userId, guestId));

    await tx
      .update(game)
      .set({
        summary: sql`
          jsonb_set(
            ${game.summary},
            '{winnerId}',
            to_jsonb(${userId}::text),
            false
          )
        `,
      })
      .where(sql`${game.summary}->>'winnerId' = ${guestId}`);

    await tx.delete(user).where(eq(user.id, guestId));
  });

  try {
    revalidateTag("users", { expire: 0 });
    revalidateTag(`user-${userId}`, { expire: 0 });
    revalidateTag(`user-${guestId}`, { expire: 0 });
    revalidateTag(`user-match-history-${userId}`, { expire: 0 });
    revalidateTag("leaderboard", { expire: 0 });
    revalidateTag("public-stats", { expire: 0 });
    revalidateTag("solo-daily-leaderboard", { expire: 0 });
    revalidateTag("solo-daily-stats", { expire: 0 });
    revalidateTag("solo-endless-leaderboard", { expire: 0 });
  } catch {
  }
}
