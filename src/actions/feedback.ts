"use server";

import { z } from "zod";
import { headers as getHeaders } from "next/headers";
import { db, feedback } from "@/db";
import { auth } from "@/lib/auth";
import { attempt } from "@/lib/rateLimit";
import { logger } from "@/lib/logger";

const siteFeedbackSchema = z.object({
  enjoyed: z.enum(["YES", "OKAY", "NO"]),
  wouldReturn: z.enum(["YES", "MAYBE", "NO"]),
  message: z.string().trim().max(300).optional(),
});

export type SiteFeedbackInput = z.infer<typeof siteFeedbackSchema>;

export async function submitSiteFeedback(input: SiteFeedbackInput) {
  const parsed = siteFeedbackSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "Invalid feedback submission." };
  }

  const headers = await getHeaders();
  const session = await auth.api.getSession({ headers });
  const ip = headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const actorKey = session?.user?.id ?? ip;

  const rateLimit = await attempt(`ratelimit:nextjs:feedback:${actorKey}`, {
    maxRequests: 5,
    windowSeconds: 600,
  });

  if (!rateLimit.allowed) {
    return {
      success: false,
      error: "Too many submissions right now. Please try again later.",
    };
  }

  try {
    await db.insert(feedback).values({
      userId: session?.user?.id ?? null,
      userName: session?.user?.name ?? "Guest",
      enjoyed: parsed.data.enjoyed,
      wouldReturn: parsed.data.wouldReturn,
      message: parsed.data.message || null,
    });

    return { success: true };
  } catch (error) {
    logger.error(
      { err: error, userId: session?.user?.id ?? null },
      "Failed to save feedback",
    );
    return { success: false, error: "Could not save feedback. Try again." };
  }
}
