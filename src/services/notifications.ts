import { db, notification } from "@/db";
import { NotificationType, sanitizeActionUrl } from "@/lib/notifications";

export interface CreateNotificationInput {
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  actionUrl?: string | null;
  meta?: Record<string, unknown> | null;
  dedupeKey?: string | null;
  expiresAt?: Date | null;
}

type DbExecutor = Pick<typeof db, "insert">;

function normalizeNotificationRow(input: CreateNotificationInput) {
  const cleanTitle = input.title.replace(/\s+/g, " ").trim().slice(0, 120);
  const cleanBody = input.body.replace(/\s+/g, " ").trim().slice(0, 500);
  const cleanDedupeKey = input.dedupeKey?.trim() || null;

  return {
    userId: input.userId,
    type: input.type,
    title: cleanTitle,
    body: cleanBody,
    actionUrl: sanitizeActionUrl(input.actionUrl),
    meta: input.meta ?? null,
    dedupeKey: cleanDedupeKey,
    expiresAt: input.expiresAt ?? null,
  };
}

export async function createUserNotification(
  input: CreateNotificationInput,
  executor: DbExecutor = db,
): Promise<boolean> {
  const row = normalizeNotificationRow(input);
  if (!row.userId || !row.title || !row.body) return false;

  const inserted = await executor
    .insert(notification)
    .values(row)
    .onConflictDoNothing({
      target: [notification.userId, notification.dedupeKey],
    })
    .returning({ id: notification.id });

  return inserted.length > 0;
}

export async function createBulkUserNotifications(
  inputs: CreateNotificationInput[],
): Promise<number> {
  const rows = inputs
    .map(normalizeNotificationRow)
    .filter((row) => Boolean(row.userId && row.title && row.body));

  if (rows.length === 0) return 0;

  const CHUNK_SIZE = 500;
  let insertedCount = 0;

  for (let i = 0; i < rows.length; i += CHUNK_SIZE) {
    const chunk = rows.slice(i, i + CHUNK_SIZE);
    const inserted = await db
      .insert(notification)
      .values(chunk)
      .onConflictDoNothing({
        target: [notification.userId, notification.dedupeKey],
      })
      .returning({ id: notification.id });
    insertedCount += inserted.length;
  }

  return insertedCount;
}
