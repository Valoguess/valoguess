"use server";

import { db, friendship } from "@/db";
import { auth } from "@/lib/auth";
import { attempt } from "@/lib/rateLimit";
import { getUserByUsername } from "@/services/auth";
import {
  getFriendships as getFriendshipsService,
  getFriendship as getFriendshipService,
} from "@/services/friendship";
import { and, eq, or } from "drizzle-orm";
import { headers } from "next/headers";
import { DEFAULT_AVATARS } from "@/consts";
import { logger } from "@/lib/logger";

const isUuid = (str: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(str);

function isUniqueViolation(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const record = err as { code?: unknown; cause?: { code?: unknown } };
  return record.code === "23505" || record.cause?.code === "23505";
}

export async function getFriendships() {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });
    const currUser = session?.user;

    if (!currUser?.id || currUser.isAnonymous) {
      return [];
    }

    return await getFriendshipsService(currUser.id);
  } catch (err) {
    logger.warn({ err }, "Failed to fetch friendships");
    return [];
  }
}

export async function sendFriendRequest(targetUsername: string) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });
    const currUser = session?.user;

    if (!currUser) {
      return {
        success: false,
        error: "You must be signed in to send friend requests",
      };
    }

    if (currUser.isAnonymous) {
      return {
        success: false,
        error: "Guest accounts cannot add friends. Please link your account.",
      };
    }

    const result = await attempt(
      `ratelimit:nextjs:sendFriendRequest:${currUser.id}`,
      { maxRequests: 10, windowSeconds: 60 },
    );

    if (!result.allowed) {
      return { success: false, error: "Too many requests" };
    }

    const clean = typeof targetUsername === "string" ? targetUsername.trim() : "";
    if (!clean) {
      return { success: false, error: "Please enter a username" };
    }

    const targetUser = await getUserByUsername(clean);
    if (!targetUser) {
      return {
        success: false,
        error: `Player with username "${clean}" not found`,
      };
    }

    if (targetUser.id === currUser.id) {
      return { success: false, error: "You cannot add yourself as a friend" };
    }

    if (targetUser.isAnonymous) {
      return { success: false, error: "Cannot add guest/anonymous accounts" };
    }

    const displayName = targetUser.name || targetUser.username;
    const targetUserData = {
      id: targetUser.id,
      name: targetUser.name || targetUser.username || "Player",
      username: targetUser.username ? `@${targetUser.username}` : undefined,
      avatar: targetUser.image || DEFAULT_AVATARS.USER,
    };

    const existing = await getFriendshipService(currUser.id, targetUser.id);

    if (existing) {
      if (existing.status === "ACCEPTED") {
        return {
          success: false,
          error: `${displayName} is already your friend`,
        };
      }

      if (existing.status === "PENDING") {
        if (existing.requesterId === currUser.id) {
          return {
            success: false,
            error: `Friend request to ${displayName} is already pending`,
          };
        }
        const accepted = await db
          .update(friendship)
          .set({ status: "ACCEPTED" })
          .where(
            and(
              eq(friendship.id, existing.id),
              eq(friendship.status, "PENDING"),
            ),
          )
          .returning({ id: friendship.id });

        if (!accepted.length) {
          return {
            success: false,
            error: "Friend request was already processed",
          };
        }

        return {
          success: true,
          message: `Accepted incoming request from ${displayName}! You are now friends.`,
          receiverId: targetUser.id,
          autoAccepted: true,
          targetUser: targetUserData,
        };
      }

      await db
        .update(friendship)
        .set({
          status: "PENDING",
          requesterId: currUser.id,
          receiverId: targetUser.id,
        })
        .where(eq(friendship.id, existing.id));

      return {
        success: true,
        message: `Friend request sent to ${displayName}!`,
        receiverId: targetUser.id,
        targetUser: targetUserData,
      };
    }

    await db.insert(friendship).values({
      requesterId: currUser.id,
      receiverId: targetUser.id,
      status: "PENDING",
    });

    return {
      success: true,
      message: `Friend request sent to ${displayName}!`,
      receiverId: targetUser.id,
      targetUser: targetUserData,
    };
  } catch (err: unknown) {
    if (isUniqueViolation(err)) {
      return {
        success: false,
        error: "Friend request already exists",
      };
    }
    logger.error({ err, targetUsername }, "Failed to send friend request");
    return {
      success: false,
      error: "Failed to send friend request",
    };
  }
}

export async function acceptFriendRequest(targetIdOrFriendshipId: string) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });
    const currUser = session?.user;

    if (!currUser) {
      return { success: false, error: "User not authenticated" };
    }

    if (currUser.isAnonymous) {
      return { success: false, error: "Guest accounts cannot manage friends" };
    }

    const rl = await attempt(`ratelimit:nextjs:friendAction:${currUser.id}`, {
      maxRequests: 20,
      windowSeconds: 60,
    });
    if (!rl.allowed) {
      return { success: false, error: "Too many requests" };
    }

    const cleanTarget =
      typeof targetIdOrFriendshipId === "string"
        ? targetIdOrFriendshipId.trim()
        : "";
    if (!cleanTarget) {
      return { success: false, error: "Invalid request id" };
    }

    const validUuid = isUuid(cleanTarget);

    const whereCondition = validUuid
      ? or(
          and(
            eq(friendship.requesterId, cleanTarget),
            eq(friendship.receiverId, currUser.id),
            eq(friendship.status, "PENDING"),
          ),
          and(
            eq(friendship.id, cleanTarget),
            eq(friendship.receiverId, currUser.id),
            eq(friendship.status, "PENDING"),
          ),
        )
      : and(
          eq(friendship.requesterId, cleanTarget),
          eq(friendship.receiverId, currUser.id),
          eq(friendship.status, "PENDING"),
        );

    const updated = await db
      .update(friendship)
      .set({ status: "ACCEPTED" })
      .where(whereCondition)
      .returning();

    if (!updated.length) {
      return {
        success: false,
        error: "Friend request not found or already processed",
      };
    }

    return {
      success: true,
      message: "Friend request accepted!",
      requesterId: updated[0]!.requesterId,
    };
  } catch (err: unknown) {
    logger.error(
      { err, targetIdOrFriendshipId },
      "Failed to accept friend request",
    );
    return {
      success: false,
      error: "Failed to accept friend request",
    };
  }
}

export async function declineFriendRequest(targetIdOrFriendshipId: string) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });
    const currUser = session?.user;

    if (!currUser) {
      return { success: false, error: "User not authenticated" };
    }

    if (currUser.isAnonymous) {
      return { success: false, error: "Guest accounts cannot manage friends" };
    }

    const rl = await attempt(`ratelimit:nextjs:friendAction:${currUser.id}`, {
      maxRequests: 20,
      windowSeconds: 60,
    });
    if (!rl.allowed) {
      return { success: false, error: "Too many requests" };
    }

    const cleanTarget =
      typeof targetIdOrFriendshipId === "string"
        ? targetIdOrFriendshipId.trim()
        : "";
    if (!cleanTarget) {
      return { success: false, error: "Invalid request id" };
    }

    const validUuid = isUuid(cleanTarget);

    const whereCondition = validUuid
      ? or(
          and(
            eq(friendship.requesterId, cleanTarget),
            eq(friendship.receiverId, currUser.id),
            eq(friendship.status, "PENDING"),
          ),
          and(
            eq(friendship.id, cleanTarget),
            eq(friendship.receiverId, currUser.id),
            eq(friendship.status, "PENDING"),
          ),
        )
      : and(
          eq(friendship.requesterId, cleanTarget),
          eq(friendship.receiverId, currUser.id),
          eq(friendship.status, "PENDING"),
        );

    const updated = await db
      .update(friendship)
      .set({ status: "DECLINED" })
      .where(whereCondition)
      .returning();

    if (!updated.length) {
      return { success: false, error: "Friend request not found" };
    }

    return {
      success: true,
      message: "Friend request declined",
      requesterId: updated[0]!.requesterId,
    };
  } catch (err: unknown) {
    logger.error(
      { err, targetIdOrFriendshipId },
      "Failed to decline friend request",
    );
    return {
      success: false,
      error: "Failed to decline friend request",
    };
  }
}

export async function cancelFriendRequest(targetIdOrFriendshipId: string) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });
    const currUser = session?.user;

    if (!currUser) {
      return { success: false, error: "User not authenticated" };
    }

    if (currUser.isAnonymous) {
      return { success: false, error: "Guest accounts cannot manage friends" };
    }

    const rl = await attempt(`ratelimit:nextjs:friendAction:${currUser.id}`, {
      maxRequests: 20,
      windowSeconds: 60,
    });
    if (!rl.allowed) {
      return { success: false, error: "Too many requests" };
    }

    const cleanTarget =
      typeof targetIdOrFriendshipId === "string"
        ? targetIdOrFriendshipId.trim()
        : "";
    if (!cleanTarget) {
      return { success: false, error: "Invalid request id" };
    }

    const validUuid = isUuid(cleanTarget);

    const whereCondition = validUuid
      ? or(
          and(
            eq(friendship.requesterId, currUser.id),
            eq(friendship.receiverId, cleanTarget),
            eq(friendship.status, "PENDING"),
          ),
          and(
            eq(friendship.id, cleanTarget),
            eq(friendship.requesterId, currUser.id),
            eq(friendship.status, "PENDING"),
          ),
        )
      : and(
          eq(friendship.requesterId, currUser.id),
          eq(friendship.receiverId, cleanTarget),
          eq(friendship.status, "PENDING"),
        );

    const deleted = await db
      .delete(friendship)
      .where(whereCondition)
      .returning();

    if (!deleted.length) {
      return { success: false, error: "Friend request not found" };
    }

    return { success: true, message: "Friend request cancelled" };
  } catch (err: unknown) {
    logger.error(
      { err, targetIdOrFriendshipId },
      "Failed to cancel friend request",
    );
    return {
      success: false,
      error: "Failed to cancel friend request",
    };
  }
}

export async function removeFriend(targetId: string) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });
    const currUser = session?.user;

    if (!currUser) {
      return { success: false, error: "User not authenticated" };
    }

    if (currUser.isAnonymous) {
      return { success: false, error: "Guest accounts cannot manage friends" };
    }

    const rl = await attempt(`ratelimit:nextjs:friendAction:${currUser.id}`, {
      maxRequests: 20,
      windowSeconds: 60,
    });
    if (!rl.allowed) {
      return { success: false, error: "Too many requests" };
    }

    const cleanTarget = typeof targetId === "string" ? targetId.trim() : "";
    if (!cleanTarget) {
      return { success: false, error: "Invalid friend id" };
    }

    const validUuid = isUuid(cleanTarget);

    const userConditions = [
      and(
        eq(friendship.requesterId, cleanTarget),
        eq(friendship.receiverId, currUser.id),
      ),
      and(
        eq(friendship.requesterId, currUser.id),
        eq(friendship.receiverId, cleanTarget),
      ),
    ];

    if (validUuid) {
      userConditions.push(
        and(
          eq(friendship.id, cleanTarget),
          or(
            eq(friendship.requesterId, currUser.id),
            eq(friendship.receiverId, currUser.id),
          ),
        ),
      );
    }

    const deleted = await db
      .delete(friendship)
      .where(and(or(...userConditions), eq(friendship.status, "ACCEPTED")))
      .returning();

    if (!deleted.length) {
      return { success: false, error: "Friendship not found" };
    }

    return { success: true, message: "Friend removed" };
  } catch (err: unknown) {
    logger.error({ err, targetId }, "Failed to remove friend");
    return { success: false, error: "Failed to remove friend" };
  }
}
