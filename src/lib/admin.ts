import ENV from "@/env";

interface SessionUserLike {
  email?: string | null;
  isAnonymous?: boolean | null;
}

export function getAdminEmailAllowlist(): Set<string> {
  const raw = ENV.ADMIN_EMAILS ?? "";
  return new Set(
    raw
      .split(",")
      .map((entry) => entry.trim().toLowerCase())
      .filter(Boolean),
  );
}

export function isAdminUser(user?: SessionUserLike | null): boolean {
  if (!user || user.isAnonymous) return false;
  const email = user.email?.trim().toLowerCase();
  if (!email) return false;
  const allowlist = getAdminEmailAllowlist();
  if (allowlist.size === 0) return false;
  return allowlist.has(email);
}
