import { eq, or, sql } from "drizzle-orm";
import { db, user } from "@/db";

export async function getUserByUsername(username: string) {
  const clean = username.trim().replace(/^@/, "");
  if (!clean) return null;

  const users = await db
    .select({
      id: user.id,
      name: user.name,
      username: user.username,
      image: user.image,
      isAnonymous: user.isAnonymous,
    })
    .from(user)
    .where(
      or(
        sql`lower(${user.username}) = lower(${clean})`,
        eq(user.id, clean),
      ),
    )
    .limit(2);

  if (!users.length) return null;

  const exact = users.find(
    (u) => u.username.toLowerCase() === clean.toLowerCase(),
  );

  return exact ?? users[0] ?? null;
}
