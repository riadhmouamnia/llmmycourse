import {
  pgTable,
  text,
  timestamp,
  uuid,
  jsonb,
  uniqueIndex,
  index,
} from "drizzle-orm/pg-core";
import { courses } from "./courses";

export const students = pgTable(
  "students",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    courseId: uuid("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),
    externalId: text("external_id"), // ID from creator's system (e.g., LMS user ID)
    email: text("email"),
    name: text("name"),
    progress: jsonb("progress").$type<StudentProgress>().default({}),
    metadata: jsonb("metadata").$type<Record<string, unknown>>(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    lastActiveAt: timestamp("last_active_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("students_course_external_id_idx").on(
      table.courseId,
      table.externalId
    ),
    index("students_course_id_idx").on(table.courseId),
    index("students_email_idx").on(table.email),
  ]
);

export interface StudentProgress {
  completedModules?: string[];
  currentModuleId?: string;
  messagesCount?: number;
  lastTopics?: string[];
  [key: string]: unknown;
}

export type Student = typeof students.$inferSelect;
export type NewStudent = typeof students.$inferInsert;
