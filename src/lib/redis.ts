import { Redis } from "ioredis";
import ENV from "@/env";
import { logger } from "./logger";

export const redis = new Redis(ENV.REDIS_URL, {
  maxRetriesPerRequest: 2,
  connectTimeout: 5000,
  commandTimeout: 5000,
  enableReadyCheck: true,
  lazyConnect: true,
});

redis.on("error", (error) => {
  logger.error({ err: error }, "[Redis Client Error]");
});
