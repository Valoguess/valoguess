"use server";

import z from "zod";
import { eq, sql } from "drizzle-orm";
import { APIError } from "better-auth/api";
import { headers as getHeaders } from "next/headers";
import { cacheLife, cacheTag, updateTag } from "next/cache";

import { db, user } from "@/db";
import { auth } from "@/lib/auth";
import { logger } from "@/lib/logger";
import { attempt } from "@/lib/rateLimit";
import { getClientIp } from "@/lib/clientIp";
import { deleteImageByUrl, uploadAvatarToCloudinary } from "@/lib/cloudinary";

import { uploadAvatar } from "@/schemas/uploadAvatar";
import { welcomeSchema } from "@/schemas/welcomeSchema";
import { usernameSchema } from "@/schemas/usernameSchema";

import {
  UpdateProfileSchema,
  updateProfileSchema,
} from "@/schemas/updateProfile";

export async function checkUsername(username: string) {
  try {
    const headers = await getHeaders();
    const ip = getClientIp(headers);
    const rateLimit = await attempt(
      `ratelimit:nextjs:checkUsername:${ip}`,
      { maxRequests: 25, windowSeconds: 60 },
    );

    if (!rateLimit.allowed) {
      return {
        available: false,
        message: "Too many requests, please slow down",
      };
    }

    const parsed = usernameSchema.safeParse(username);

    if (!parsed.success) {
      return {
        available: false,
        message: parsed.error.issues[0]?.message ?? "Invalid username",
      };
    }

    if (!parsed.data) {
      return {
        available: false,
        message: "Username cannot be empty",
      };
    }

    const [existingUser] = await db
      .select({ id: user.id })
      .from(user)
      .where(sql`lower(${user.username}) = lower(${parsed.data})`)
      .limit(1);

    return existingUser
      ? { available: false, message: "Username is already taken" }
      : { available: true, message: "Username is available" };
  } catch (err) {
    logger.error({ err }, "Failed to check username availability");
    return {
      available: false,
      message: "Unable to check username right now",
    };
  }
}

export async function updateUser(formData: z.infer<typeof welcomeSchema>) {
  const headers = await getHeaders();
  const session = await auth.api.getSession({ headers });
  const currUser = session?.user;

  if (!currUser) {
    return { success: false, error: "User not authenticated" };
  }

  const rl = await attempt(`ratelimit:nextjs:updateUser:${currUser.id}`, {
    maxRequests: 10,
    windowSeconds: 60,
  });
  if (!rl.allowed) {
    return { success: false, error: "Too many requests, please slow down" };
  }

  try {
    const { username: nextUsername, name: nextName } =
      welcomeSchema.parse(formData);

    if (!nextName && !nextUsername) {
      return { success: false, error: "No data to update" };
    }

    const existing = await getUserById(currUser.id);

    if (!existing) {
      return { success: false, error: "User not found" };
    }

    const COOLDOWN_MS = 30 * 24 * 60 * 60 * 1000;
    const now = new Date();

    const canUpdate = (lastUpdatedAt: Date | null | undefined) =>
      !lastUpdatedAt ||
      now.getTime() - new Date(lastUpdatedAt).getTime() >= COOLDOWN_MS;

    const updates: {
      name?: string;
      username?: string;
    } = {};

    if (nextName && nextName !== existing.name) {
      if (!canUpdate(existing.nameUpdatedAt)) {
        return {
          success: false,
          error: "You can change your name only once every 30 days",
        };
      }

      updates.name = nextName;
    }

    if (nextUsername && nextUsername !== existing.username) {
      if (currUser.isAnonymous) {
        return {
          success: false,
          error: "Anonymous users cannot change their username",
        };
      }

      if (!canUpdate(existing.usernameUpdatedAt)) {
        return {
          success: false,
          error: "You can change your username only once every 30 days",
        };
      }

      const [existingOwner] = await db
        .select({ id: user.id })
        .from(user)
        .where(sql`lower(${user.username}) = lower(${nextUsername})`)
        .limit(1);

      if (existingOwner && existingOwner.id !== currUser.id) {
        return {
          success: false,
          error: "Username is already taken",
        };
      }

      updates.username = nextUsername;
    }

    if (Object.keys(updates).length === 0) {
      return { success: true };
    }

    await auth.api.updateUser({
      body: updates,
      headers,
    });

    updateTag("users");
    updateTag(`user-${currUser.id}`);
    updateTag("leaderboard");

    return { success: true };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        success: false,
        error: "Invalid input data",
      };
    }

    if (error instanceof APIError) {
      return {
        success: false,
        error: error.message || "Failed to update user",
      };
    }

    logger.error({ err: error, userId: currUser.id }, "Failed to update user");

    return {
      success: false,
      error: "Failed to update user",
    };
  }
}

export async function uploadUserAvatar(formData: FormData) {
  const headers = await getHeaders();

  const session = await auth.api.getSession({
    headers,
  });
  const currUser = session?.user;

  if (!currUser) {
    return { success: false, error: "User not authenticated" };
  }

  if (currUser.isAnonymous) {
    return { success: false, error: "Guest accounts cannot upload avatars" };
  }

  const result = await attempt(
    `ratelimit:nextjs:uploadUserAvatar:${currUser.id}`,
    { maxRequests: 5, windowSeconds: 60 },
  );

  if (!result.allowed) {
    return { success: false, error: "Too many requests" };
  }

  const userId = currUser.id;

  try {
    const rawfileData = formData.get("avatar") as File;
    const { file } = uploadAvatar.parse({ file: rawfileData });

    const secureUrl = await uploadAvatarToCloudinary(file, userId);

    await auth.api.updateUser({
      body: { image: secureUrl },
      headers,
    });

    updateTag("users");
    updateTag(`user-${userId}`);
    updateTag("leaderboard");

    return {
      success: true,
      url: secureUrl,
    };
  } catch (err) {
    logger.error({ err, userId }, "Failed to upload avatar");
    return {
      success: false,
      error: "Failed to upload avatar",
    };
  }
}

export async function removeUserAvatar() {
  const headers = await getHeaders();

  const session = await auth.api.getSession({
    headers,
  });
  const currUser = session?.user;

  if (!currUser) {
    return { success: false, error: "User not authenticated" };
  }

  if (currUser.isAnonymous) {
    return { success: false, error: "Guest accounts cannot modify avatars" };
  }

  const rl = await attempt(
    `ratelimit:nextjs:removeUserAvatar:${currUser.id}`,
    { maxRequests: 5, windowSeconds: 60 },
  );
  if (!rl.allowed) {
    return { success: false, error: "Too many requests" };
  }

  const previousImage = currUser.image;
  if (!previousImage) {
    return { success: true };
  }

  try {
    await auth.api.updateUser({
      body: { image: null },
      headers,
    });

    await deleteImageByUrl(previousImage, currUser.id);

    updateTag("users");
    updateTag(`user-${currUser.id}`);
    updateTag("leaderboard");

    return { success: true };
  } catch (err) {
    logger.error({ err, userId: currUser.id }, "Failed to remove avatar");
    return { success: false, error: "Failed to remove avatar" };
  }
}

export async function updateUserProfile(formData: UpdateProfileSchema) {
  const headers = await getHeaders();
  const session = await auth.api.getSession({ headers });
  const currUser = session?.user;

  if (!currUser) {
    return { success: false, error: "User not authenticated" };
  }

  const rl = await attempt(
    `ratelimit:nextjs:updateUserProfile:${currUser.id}`,
    { maxRequests: 15, windowSeconds: 60 },
  );
  if (!rl.allowed) {
    return { success: false, error: "Too many requests, please slow down" };
  }

  try {
    const { banner, tagline } = updateProfileSchema.parse(formData);

    if (banner === undefined && tagline === undefined) {
      return { success: true };
    }

    await auth.api.updateUser({
      body: {
        ...(banner !== undefined && { banner }),
        ...(tagline !== undefined && { tagline }),
      },
      headers,
    });

    updateTag("users");
    updateTag(`user-${currUser.id}`);
    updateTag("leaderboard");

    return { success: true };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { success: false, error: "Invalid input data" };
    }
    logger.error(
      { err: error, userId: currUser.id },
      "Failed to update user profile",
    );
    return { success: false, error: "Failed to update user profile" };
  }
}

async function getUserById(userId: string) {
  "use cache";
  cacheTag("users", `user-${userId}`);
  cacheLife("hours");

  const [found] = await db
    .select({
      id: user.id,
      name: user.name,
      username: user.username,
      nameUpdatedAt: user.nameUpdatedAt,
      usernameUpdatedAt: user.usernameUpdatedAt,
    })
    .from(user)
    .where(eq(user.id, userId))
    .limit(1);
  return found ?? null;
}
