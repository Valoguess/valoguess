import * as z from "zod";
import { PLAYER_BANNERS } from "@/consts/banners";

const VALID_BANNER_IDS = new Set(PLAYER_BANNERS.map((b) => b.id));

export const updateProfileSchema = z.object({
  banner: z
    .string()
    .refine((id) => VALID_BANNER_IDS.has(id), "Invalid banner")
    .optional(),
  tagline: z
    .string()
    .trim()
    .max(60, "Tagline must be 60 characters or fewer")
    .optional(),
});

export type UpdateProfileSchema = z.infer<typeof updateProfileSchema>;
