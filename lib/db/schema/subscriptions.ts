import { pgTable, text, timestamp, uuid, integer, index } from "drizzle-orm/pg-core";
import { users } from "./users";

export const subscriptions = pgTable(
  "subscriptions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .unique()
      .references(() => users.id, { onDelete: "cascade" }),
    stripeSubscriptionId: text("stripe_subscription_id").unique(),
    stripePriceId: text("stripe_price_id"),
    stripeCurrentPeriodEnd: timestamp("stripe_current_period_end"),
    stripeCurrentPeriodStart: timestamp("stripe_current_period_start"),
    status: text("status").notNull().default("active"), // active, past_due, canceled, trialing
    tier: text("tier").notNull().default("free"), // free, starter, pro
    // Usage tracking
    messagesUsed: integer("messages_used").default(0).notNull(),
    messagesLimit: integer("messages_limit").default(100).notNull(),
    storageUsedBytes: integer("storage_used_bytes").default(0).notNull(),
    storageLimitBytes: integer("storage_limit_bytes")
      .default(1073741824) // 1GB
      .notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    index("subscriptions_user_id_idx").on(table.userId),
    index("subscriptions_stripe_subscription_id_idx").on(
      table.stripeSubscriptionId
    ),
  ]
);

export type Subscription = typeof subscriptions.$inferSelect;
export type NewSubscription = typeof subscriptions.$inferInsert;

// Tier limits configuration
export const TIER_LIMITS = {
  free: {
    courses: 1,
    studentsPerCourse: 10,
    messagesPerMonth: 100,
    storageBytes: 1 * 1024 * 1024 * 1024, // 1GB
  },
  starter: {
    courses: 5,
    studentsPerCourse: 100,
    messagesPerMonth: 5000,
    storageBytes: 10 * 1024 * 1024 * 1024, // 10GB
  },
  pro: {
    courses: -1, // unlimited
    studentsPerCourse: -1, // unlimited
    messagesPerMonth: 50000,
    storageBytes: 100 * 1024 * 1024 * 1024, // 100GB
  },
} as const;

export type TierName = keyof typeof TIER_LIMITS;
