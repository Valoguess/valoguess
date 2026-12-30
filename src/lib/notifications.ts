import { getSafeRedirectPath } from "@/lib/safeRedirect";

export const NOTIFICATION_TYPES = [
  "MESSAGE",
  "LEADERBOARD",
  "ANNOUNCEMENT",
  "SYSTEM",
] as const;

export type NotificationType = (typeof NOTIFICATION_TYPES)[number];

export function sanitizeActionUrl(url?: string | null): string | null {
  if (!url) return null;
  const safe = getSafeRedirectPath(url, "");
  if (!safe) return null;
  return safe.slice(0, 200);
}
