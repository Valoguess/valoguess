import { sql } from "drizzle-orm";
import {
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import { user } from "./user";

export const soloEndlessRun = pgTable(
  "solo_endless_run",
  {
    id: uuid("id")
      .primaryKey()
      .default(sql`uuidv7()`),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    mode: varchar("mode", { length: 32 }).default("IMPOSTER_ENDLESS").notNull(),
    status: varchar("status", { length: 16 }).default("IN_PROGRESS").notNull(),
    seed: varchar("seed", { length: 64 }).notNull(),
    roundsCleared: integer("rounds_cleared").default(0).notNull(),
    score: integer("score").default(0).notNull(),
    bestCombo: integer("best_combo").default(0).notNull(),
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
    index("solo_endless_user_mode_status_idx").on(
      table.userId,
      table.mode,
      table.status,
    ),
    index("solo_endless_mode_status_score_idx").on(
      table.mode,
      table.status,
      table.score,
      table.roundsCleared,
    ),
  ],
);
