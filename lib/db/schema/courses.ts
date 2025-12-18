import {
  pgTable,
  text,
  timestamp,
  uuid,
  boolean,
  jsonb,
  real,
} from "drizzle-orm/pg-core";
import { users } from "./users";

export const courses = pgTable("courses", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  description: text("description"),
  slug: text("slug").notNull().unique(),
  isPublished: boolean("is_published").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const courseSettings = pgTable("course_settings", {
  id: uuid("id").primaryKey().defaultRandom(),
  courseId: uuid("course_id")
    .notNull()
    .unique()
    .references(() => courses.id, { onDelete: "cascade" }),
  // AI Configuration
  aiModel: text("ai_model").default("claude-3-5-sonnet-20241022").notNull(), // claude-3-5-sonnet-20241022, gpt-4o
  aiProvider: text("ai_provider").default("anthropic").notNull(), // anthropic, openai
  temperature: real("temperature").default(0.7).notNull(),
  systemPrompt: text("system_prompt"),
  // Widget Customization
  welcomeMessage: text("welcome_message").default(
    "Hi! I'm your AI tutor. How can I help you today?"
  ),
  widgetPrimaryColor: text("widget_primary_color").default("#6366f1"),
  widgetPosition: text("widget_position").default("bottom-right"), // bottom-right, bottom-left
  widgetTheme: jsonb("widget_theme").$type<Record<string, string>>(),
  // Access Control
  allowedDomains: text("allowed_domains").array(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export type Course = typeof courses.$inferSelect;
export type NewCourse = typeof courses.$inferInsert;
export type CourseSettings = typeof courseSettings.$inferSelect;
export type NewCourseSettings = typeof courseSettings.$inferInsert;
