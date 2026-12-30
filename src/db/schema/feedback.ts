import { sql } from "drizzle-orm";
import { index, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { user } from "./user";

export const feedback = pgTable(
  "feedback",
  {
    id: uuid("id")
      .primaryKey()
      .default(sql`uuidv7()`),
    userId: text("user_id").references(() => user.id, { onDelete: "set null" }),
    userName: text("user_name"),
    category: text("category"),
    enjoyed: text("enjoyed"),
    wouldReturn: text("would_return"),
    message: text("message"),
    seenAt: timestamp("seen_at"),
    repliedAt: timestamp("replied_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("feedback_created_at_idx").on(table.createdAt),
    index("feedback_user_idx").on(table.userId),
  ],
);
