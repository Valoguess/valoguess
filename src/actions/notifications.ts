"use server";

import { headers as getHeaders } from "next/headers";
import { and, count, desc, eq, gt, isNull, or } from "drizzle-orm";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { db, notification } from "@/db";
import { logger } from "@/lib/logger";

export interface NotificationItem {
  id: string;
  type: string;
  title: string;
  body: string;
  actionUrl: string | null;
  meta: Record<string, unknown> | null;
  readAt: string | null;
  createdAt: string;
}

const notificationIdSchema = z.string().uuid();

async function getCurrentUserId(): Promise<string | null> {
  const headers = await getHeaders();
  const session = await auth.api.getSession({ headers });
  return session?.user?.id ?? null;
}

export async function getMyNotificationsAction(limit = 30): Promise<{
  success: boolean;
  unreadCount: number;
  items: NotificationItem[];
  error?: string;
}> {
  const userId = await getCurrentUserId();
  if (!userId) {
    return { success: false, unreadCount: 0, items: [], error: "Unauthorized" };
  }

  const safeLimit = Number.isFinite(limit)
    ? Math.min(50, Math.max(1, Math.trunc(limit)))
    : 30;
  const now = new Date();
  const activeFilter = and(
    eq(notification.userId, userId),
    or(isNull(notification.expiresAt), gt(notification.expiresAt, now)),
  );

  try {
    const [rows, unreadRows] = await Promise.all([
      db
        .select({
          id: notification.id,
          type: notification.type,
          title: notification.title,
          body: notification.body,
          actionUrl: notification.actionUrl,
          meta: notification.meta,
          readAt: notification.readAt,
          createdAt: notification.createdAt,
        })
        .from(notification)
        .where(activeFilter)
        .orderBy(desc(notification.createdAt))
        .limit(safeLimit),
      db
        .select({ value: count() })
        .from(notification)
        .where(and(activeFilter, isNull(notification.readAt))),
    ]);

    return {
      success: true,
      unreadCount: Number(unreadRows[0]?.value ?? 0),
      items: rows.map((row) => ({
        id: row.id,
        type: row.type,
        title: row.title,
        body: row.body,
        actionUrl: row.actionUrl ?? null,
        meta: row.meta ?? null,
        readAt: row.readAt ? row.readAt.toISOString() : null,
        createdAt: row.createdAt.toISOString(),
      })),
    };
  } catch (err) {
    logger.warn({ err, userId }, "Notification table not ready or query failed");
    return { success: true, unreadCount: 0, items: [] };
  }
}

export async function getUnreadNotificationCountAction(): Promise<{
  success: boolean;
  count: number;
}> {
  const userId = await getCurrentUserId();
  if (!userId) {
    return { success: true, count: 0 };
  }

  const now = new Date();

  try {
    const rows = await db
      .select({ value: count() })
      .from(notification)
      .where(
        and(
          eq(notification.userId, userId),
          isNull(notification.readAt),
          or(isNull(notification.expiresAt), gt(notification.expiresAt, now)),
        ),
      );

    return { success: true, count: Number(rows[0]?.value ?? 0) };
  } catch (err) {
    logger.warn({ err, userId }, "Unread notification count query failed");
    return { success: true, count: 0 };
  }
}

export async function markNotificationReadAction(
  notificationId: string,
): Promise<{ success: boolean; error?: string }> {
  const userId = await getCurrentUserId();
  if (!userId) {
    return { success: false, error: "Unauthorized" };
  }

  const parsed = notificationIdSchema.safeParse(notificationId);
  if (!parsed.success) {
    return { success: false, error: "Invalid notification id" };
  }

  try {
    await db
      .update(notification)
      .set({ readAt: new Date() })
      .where(
        and(
          eq(notification.id, parsed.data),
          eq(notification.userId, userId),
          isNull(notification.readAt),
        ),
      );

    return { success: true };
  } catch (err) {
    logger.error(
      { err, userId, notificationId: parsed.data },
      "Failed to mark notification read",
    );
    return { success: false, error: "Failed to mark notification read" };
  }
}

export async function markAllNotificationsReadAction(): Promise<{
  success: boolean;
  error?: string;
}> {
  const userId = await getCurrentUserId();
  if (!userId) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    await db
      .update(notification)
      .set({ readAt: new Date() })
      .where(and(eq(notification.userId, userId), isNull(notification.readAt)));

    return { success: true };
  } catch (err) {
    logger.error({ err, userId }, "Failed to mark all notifications read");
    return { success: false, error: "Failed to mark notifications read" };
  }
}

export async function deleteNotificationAction(
  notificationId: string,
): Promise<{ success: boolean; error?: string }> {
  const userId = await getCurrentUserId();
  if (!userId) {
    return { success: false, error: "Unauthorized" };
  }

  const parsed = notificationIdSchema.safeParse(notificationId);
  if (!parsed.success) {
    return { success: false, error: "Invalid notification id" };
  }

  try {
    await db
      .delete(notification)
      .where(
        and(eq(notification.id, parsed.data), eq(notification.userId, userId)),
      );

    return { success: true };
  } catch (err) {
    logger.error(
      { err, userId, notificationId: parsed.data },
      "Failed to delete notification",
    );
    return { success: false, error: "Failed to delete notification" };
  }
}
