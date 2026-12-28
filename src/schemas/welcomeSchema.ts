import * as z from "zod";
import { sanitizeDisplayName } from "@/lib/sanitizeDisplayName";

export const welcomeSchema = z.object({
  username: z
    .string()
    .min(3, "Username must be at least 3 characters long")
    .max(16, "Username must not exceed 16 characters")
    .regex(
      /^[a-zA-Z0-9_.-]+$/,
      "Username can only contain letters, numbers, underscores, hyphens, and dots"
    )
    .optional(),
  name: z
    .string()
    .transform((val) => sanitizeDisplayName(val))
    .pipe(
      z
        .string()
        .min(1, "Display name must be at least 1 character long")
        .max(16, "Display name must not exceed 16 characters"),
    )
    .optional(),
});
