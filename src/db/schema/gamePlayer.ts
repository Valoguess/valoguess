import { sql } from "drizzle-orm";
import {
  pgTable,
  pgEnum,
  text,
  integer,
  timestamp,
  uuid,
  index,
  uniqueIndex,
  jsonb,
} from "drizzle-orm/pg-core";
import { user } from "./user";
import { game } from "./game";
import { gameTeam } from "./gameTeam";

export const gamePlayerOutcomeEnum = pgEnum("game_player_outcome", [
  "WIN",
  "LOSS",
  "DRAW",
]);

export const gamePlayer = pgTable(
  "game_player",
  {
    id: uuid("id")
      .primaryKey()
      .default(sql`uuidv7()`),

    gameId: uuid("game_id")
      .notNull()
      .references(() => game.id, { onDelete: "cascade" }),

    userId: text("user_id")
      .notNull()
      .references(() => user.id),

    name: text("name").notNull(),

    tagline: text("tagline"),
    image: text("image"),
    banner: text("banner"),

    teamId: uuid("team_id").references(() => gameTeam.id, {
      onDelete: "set null",
    }),

    outcome: gamePlayerOutcomeEnum("outcome"),

    placement: integer("placement"),

    score: integer("score"),

    details: jsonb("details").$type<Record<string, unknown>>().notNull(),

    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("game_player_game_user_uidx").on(table.gameId, table.userId),
    index("game_player_user_created_idx").on(table.userId, table.createdAt),
    index("game_player_team_idx").on(table.teamId),
    index("game_player_created_at_idx").on(table.createdAt),
  ],
);
