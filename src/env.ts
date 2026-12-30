import * as z from "zod";

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),
  REDIS_URL: z.string().min(1),
  GOOGLE_CLIENT_ID: z.string().min(1),
  GOOGLE_CLIENT_SECRET: z.string().min(1),
  BETTER_AUTH_SECRET: z.string().min(1),
  BETTER_AUTH_URL: z.string().min(1),
  RESEND_API_KEY: z.string().min(1),
  CLOUDINARY_URL: z.string().min(1),
  DATABASE_URL: z.string().min(1),
  INTERNAL_SOCKET_SERVER_URL: z.string().min(1),

  NEXT_PUBLIC_SOCKET_SERVER_URL: z.string().min(1),

  ADMIN_EMAILS: z.string().optional(),
  ADMIN_SECRET: z.string().optional(),
});

type EnvConfig = z.infer<typeof envSchema>;
let ENV: EnvConfig;

const isBrowser = typeof window !== "undefined";

if (process.env.SKIP_ENV_VALIDATION === "true" || isBrowser) {
  if (!isBrowser) {
    console.warn("Skipping environment variable validation");
  }

  ENV = {
    ...process.env,
    NEXT_PUBLIC_SOCKET_SERVER_URL: process.env.NEXT_PUBLIC_SOCKET_SERVER_URL!,
  } as unknown as EnvConfig;
}
else {
  const parsed = envSchema.safeParse(process.env);

  if (!parsed.success) {
    console.error(
      "Invalid environment variables:",
      z.prettifyError(parsed.error),
    );

    process.exit(1);
  }

  ENV = parsed.data;
}

export default ENV;
