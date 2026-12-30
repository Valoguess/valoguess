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

const feedbackNoteSchema = z.object({
  category: z.enum(["BUG", "IDEA", "OTHER"]),
  message: z.string().trim().min(3).max(400),
});

export type SiteFeedbackInput = z.infer<typeof siteFeedbackSchema>;
export type FeedbackNoteInput = z.infer<typeof feedbackNoteSchema>;

export async function submitSiteFeedback(input: SiteFeedbackInput) {
  const parsed = siteFeedbackSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "Invalid feedback submission." };
  }

  const headers = await getHeaders();
  const session = await auth.api.getSession({ headers });
  if (!session?.user?.id) {
    return { success: false, error: "Sign in or play as a guest first." };
  }

  const rateLimit = await attempt(
    `ratelimit:nextjs:feedback:${session.user.id}`,
    {
      maxRequests: 5,
      windowSeconds: 600,
    },
  );

  if (!rateLimit.allowed) {
    return {
      success: false,
      error: "Too many submissions right now. Please try again later.",
    };
  }

  try {
    await db.insert(feedback).values({
      userId: session.user.id,
      userName: session.user.name ?? "Guest",
      category: null,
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

export async function submitFeedbackNote(input: FeedbackNoteInput) {
  const parsed = feedbackNoteSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: "Please write at least a short note (3–400 characters).",
    };
  }

  const headers = await getHeaders();
  const session = await auth.api.getSession({ headers });
  if (!session?.user?.id) {
    return { success: false, error: "Sign in or play as a guest first." };
  }

  const rateLimit = await attempt(
    `ratelimit:nextjs:feedback:${session.user.id}`,
    {
      maxRequests: 5,
      windowSeconds: 600,
    },
  );

  if (!rateLimit.allowed) {
    return {
      success: false,
      error: "Too many notes sent right now. Please try again later.",
    };
  }

  try {
    await db.insert(feedback).values({
      userId: session.user.id,
      userName: session.user.name ?? "Guest",
      category: parsed.data.category,
      enjoyed: null,
      wouldReturn: null,
      message: parsed.data.message,
    });

    return { success: true };
  } catch (error) {
    logger.error(
      { err: error, userId: session?.user?.id ?? null },
      "Failed to save feedback note",
    );
    return { success: false, error: "Could not send note. Try again." };
  }
}
