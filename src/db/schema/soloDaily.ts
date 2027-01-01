import { sql } from "drizzle-orm";
import {
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import { user } from "./user";

export const soloModeEnum = pgEnum("solo_mode", [
  "DAILY_CASEFILE",
  "DAILY_IMPOSTER",
]);

export const soloAttemptStatusEnum = pgEnum("solo_attempt_status", [
  "IN_PROGRESS",
  "WON",
  "LOST",
]);

export const soloDailyAttempt = pgTable(
  "solo_daily_attempt",
  {
    id: uuid("id")
      .primaryKey()
      .default(sql`uuidv7()`),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    mode: soloModeEnum("mode").notNull(),
    dateKey: varchar("date_key", { length: 10 }).notNull(),
    status: soloAttemptStatusEnum("status").default("IN_PROGRESS").notNull(),
    score: integer("score").default(0).notNull(),
    attemptsUsed: integer("attempts_used").default(0).notNull(),
    activeSeconds: integer("active_seconds").default(0).notNull(),
    state: jsonb("state").$type<Record<string, unknown>>().notNull(),
    startedAt: timestamp("started_at").defaultNow().notNull(),
    completedAt: timestamp("completed_at"),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    uniqueIndex("solo_daily_user_mode_date_uidx").on(
      table.userId,
      table.mode,
      table.dateKey,
    ),
    index("solo_daily_mode_date_status_idx").on(
      table.mode,
      table.dateKey,
      table.status,
    ),
    index("solo_daily_user_mode_completed_idx").on(
      table.userId,
      table.mode,
      table.completedAt,
    ),
  ],
);
