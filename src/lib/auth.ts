import crypto from "crypto";
import { eq } from "drizzle-orm";
import { betterAuth } from "better-auth";
import { APIError } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { redisStorage } from "@better-auth/redis-storage";
import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { anonymous, username, jwt, magicLink } from "better-auth/plugins";

import ENV from "@/env";
import { redis } from "./redis";
import { logger } from "./logger";
import { db, schema, user as userTable } from "@/db";
import { sendMagicLinkEmail } from "./resend";
import { isOwnedCloudinaryAvatarUrl } from "./cloudinary";
import { migrateAnonUser } from "@/services/user";
import { PLAYER_BANNERS } from "@/consts/banners";
import { welcomeSchema } from "@/schemas/welcomeSchema";
import { usernameSchema } from "@/schemas/usernameSchema";

const VALID_BANNER_IDS = new Set(PLAYER_BANNERS.map((b) => b.id));
const COOLDOWN_MS = 30 * 24 * 60 * 60 * 1000;

function isAllowedImageUrl(raw: string, userId: string): boolean {
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== "https:") return false;
    const host = parsed.hostname.toLowerCase();
    if (
      host === "lh3.googleusercontent.com" ||
      host.endsWith(".googleusercontent.com")
    ) {
      return true;
    }
    return isOwnedCloudinaryAvatarUrl(raw, userId);
  } catch {
    return false;
  }
}

export const auth = betterAuth({
  baseURL: ENV.BETTER_AUTH_URL,
  database: drizzleAdapter(db, {
    provider: "pg",
    schema
  }),
  user: {
    additionalFields: {
      usernameUpdatedAt: { type: "date", input: false },
      nameUpdatedAt: { type: "date", input: false },
      tagline: { type: "string", defaultValue: "New Player" },
      banner: { type: "string" },
    }
  },
  advanced: {
    ipAddress: {
      ipAddressHeaders: ["cf-connecting-ip", "x-real-ip", "x-forwarded-for"],
      trustedProxies: [
        "127.0.0.1/32",
        "10.0.0.0/8",
        "172.16.0.0/12",
        "192.168.0.0/16",
        "::1/128",
      ],
    },
  },
  secondaryStorage: redisStorage({
		client: redis,
		keyPrefix: "better-auth:",
  }),
  session: {
    cookieCache: {
      enabled: true,
      maxAge: 5 * 60,
    },
  },
  rateLimit: {
    enabled: true,
    storage: "secondary-storage",
    customRules: {
      "/sign-in/magic-link": {
        window: 60,
        max: 3,
      },
      "/sign-in/anonymous": {
        window: 900,
        max: 40,
      }
    }
  },
  socialProviders: {
    google: {
      clientId: ENV.GOOGLE_CLIENT_ID as string,
      clientSecret: ENV.GOOGLE_CLIENT_SECRET as string,
      mapProfileToUser: (profile) => {
        const cleanPrefix = profile.email.split("@")[0].replace(/[^a-zA-Z0-9_]/g, "_").toLowerCase();
        const username = `${cleanPrefix}_${crypto.randomInt(1000, 9999)}`; 
        return {
          username
        }
      }
    },

  },
  plugins: [
    magicLink({
      sendMagicLink: async ({ email, url }) => {
        try {
          await sendMagicLinkEmail(email, url);
        } catch (err) {
          logger.error({ err, email }, "Magic link delivery failed");
          throw err;
        }
      },
    }),
    anonymous({
      disableDeleteAnonymousUser: true,
      onLinkAccount: async ({ anonymousUser, newUser }) => {
        const guestId = anonymousUser.user.id;
        const userId = newUser.user.id;

        if (guestId === userId) return;

        await migrateAnonUser(guestId, userId);
      },
    }),
    username({
      displayUsername: false,
    }),
    jwt({
      jwt: {
        expirationTime: "1h",
        definePayload: ({user}) => {
          return {
            id: user.id,
            name: user.name,
            username: user.username,
            banner: user.banner ?? undefined,
            tagline: user.tagline ?? undefined,
            image: user.image ?? undefined,
          }
        }
      }
    }),
    nextCookies(),
  ],
  databaseHooks: {
    user: {
      create: {
        before: async (user, ctx) => {
          const randomValue = crypto.randomBytes(3).toString("hex");
          
          if (ctx?.path === "/sign-in/anonymous") {
            user.username = `guest-${randomValue}`;
            user.name = `Guest.${randomValue}`;
            user.email = `guest.${randomValue}@valoguess.fun`;
          } else if (ctx?.path === "/magic-link/verify") {
            const emailPrefix = user.email.split("@")[0]
            user.username = emailPrefix.replace(/[^a-zA-Z0-9_]/g, "_").toLowerCase() + `_${randomValue}`;
            user.name = emailPrefix;
          }
        }
      },
      update: {
        before: async (data, ctx) => {
          if (ctx?.path !== "/update-user") {
            return { data };
          }

          const sessionUserId = ctx.context?.session?.user?.id;
          if (!sessionUserId) {
            throw new APIError("UNAUTHORIZED", {
              message: "User not authenticated",
            });
          }

          const [existing] = await db
            .select({
              id: userTable.id,
              name: userTable.name,
              username: userTable.username,
              isAnonymous: userTable.isAnonymous,
              nameUpdatedAt: userTable.nameUpdatedAt,
              usernameUpdatedAt: userTable.usernameUpdatedAt,
            })
            .from(userTable)
            .where(eq(userTable.id, sessionUserId))
            .limit(1);

          if (!existing) {
            throw new APIError("NOT_FOUND", { message: "User not found" });
          }

          const next = { ...data } as Record<string, unknown>;
          delete next.nameUpdatedAt;
          delete next.usernameUpdatedAt;

          const now = new Date();
          const canUpdate = (lastUpdatedAt: Date | null | undefined) =>
            !lastUpdatedAt ||
            now.getTime() - new Date(lastUpdatedAt).getTime() >= COOLDOWN_MS;

          if (next.name !== undefined) {
            const parsedName = welcomeSchema.shape.name.safeParse(next.name);
            if (!parsedName.success) {
              throw new APIError("BAD_REQUEST", {
                message: parsedName.error.issues[0]?.message ?? "Invalid name",
              });
            }
            next.name = parsedName.data;
            if (parsedName.data !== existing.name) {
              if (!canUpdate(existing.nameUpdatedAt)) {
                throw new APIError("BAD_REQUEST", {
                  message: "You can change your name only once every 30 days",
                });
              }
              next.nameUpdatedAt = now;
            }
          }

          if (next.username !== undefined) {
            const parsedUsername = usernameSchema.safeParse(next.username);
            if (!parsedUsername.success) {
              throw new APIError("BAD_REQUEST", {
                message:
                  parsedUsername.error.issues[0]?.message ?? "Invalid username",
              });
            }
            next.username = parsedUsername.data;
            if (parsedUsername.data !== existing.username) {
              if (existing.isAnonymous) {
                throw new APIError("FORBIDDEN", {
                  message: "Anonymous users cannot change their username",
                });
              }
              if (!canUpdate(existing.usernameUpdatedAt)) {
                throw new APIError("BAD_REQUEST", {
                  message:
                    "You can change your username only once every 30 days",
                });
              }
              next.usernameUpdatedAt = now;
            }
          }

          if (next.banner !== undefined && next.banner !== null) {
            if (
              typeof next.banner !== "string" ||
              !VALID_BANNER_IDS.has(next.banner)
            ) {
              throw new APIError("BAD_REQUEST", { message: "Invalid banner" });
            }
          }

          if (next.tagline !== undefined && next.tagline !== null) {
            if (typeof next.tagline !== "string") {
              throw new APIError("BAD_REQUEST", { message: "Invalid tagline" });
            }
            const trimmed = next.tagline.trim();
            if (trimmed.length > 60) {
              throw new APIError("BAD_REQUEST", {
                message: "Tagline must be 60 characters or fewer",
              });
            }
            next.tagline = trimmed;
          }

          if (next.image !== undefined && next.image !== null) {
            if (
              typeof next.image !== "string" ||
              !isAllowedImageUrl(next.image, sessionUserId)
            ) {
              throw new APIError("BAD_REQUEST", {
                message: "Invalid image URL",
              });
            }
          }

          return { data: next };
        },
      },
    }
  },
  
});