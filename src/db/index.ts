import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { logger } from "@/lib/logger";

import { jwks } from "./schema/jwks";
import { user } from "./schema/user";
import { account } from "./schema/account";
import { session } from "./schema/session";
import { game, gameModeEnum } from "./schema/game";
import { feedback } from "./schema/feedback";
import { notification } from "./schema/notification";
import {
  soloDailyAttempt,
  soloModeEnum,
  soloAttemptStatusEnum,
} from "./schema/soloDaily";
import { soloEndlessRun } from "./schema/soloEndless";
import { userSettings } from "./schema/userSettings";
import { verification } from "./schema/verification";
import { gameTeam, gameOutcomeEnum } from "./schema/gameTeam";
import { gameAward, gameAwardTypeEnum } from "./schema/gameAward";
import { friendship, friendshipStatusEnum } from "./schema/friendship";
import { gamePlayer, gamePlayerOutcomeEnum } from "./schema/gamePlayer";

import { relations } from "./relations";
import ENV from "@/env";

const globalForDb = globalThis as typeof globalThis & {
  pgPool?: Pool;
};

export const pool =
  globalForDb.pgPool ??
  new Pool({
    connectionString: ENV.DATABASE_URL!,
    max: 10,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 5_000,
  });

if (!globalForDb.pgPool) {
  pool.on("error", (err) => {
    logger.error({ err }, "Unexpected Postgres pool error");
  });
}

if (ENV.NODE_ENV !== "production") {
  globalForDb.pgPool = pool;
}

export const db = drizzle({ client: pool, relations });

export const schema = {
  user,
  account,
  userSettings,
  session,
  verification,
  friendship,
  friendshipStatusEnum,
  game,
  gameModeEnum,
  gamePlayer,
  gamePlayerOutcomeEnum,
  gameTeam,
  gameOutcomeEnum,
  gameAward,
  gameAwardTypeEnum,
  feedback,
  notification,
  soloDailyAttempt,
  soloModeEnum,
  soloAttemptStatusEnum,
  soloEndlessRun,
  jwks
}

export {
  user,
  account,
  userSettings,
  session,
  verification,
  friendship,
  friendshipStatusEnum,
  game,
  gameModeEnum,
  gamePlayer,
  gamePlayerOutcomeEnum,
  gameTeam,
  gameOutcomeEnum,
  gameAward,
  gameAwardTypeEnum,
  feedback,
  notification,
  soloDailyAttempt,
  soloModeEnum,
  soloAttemptStatusEnum,
  soloEndlessRun,
  jwks
}