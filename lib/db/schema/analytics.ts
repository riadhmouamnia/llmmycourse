import {
  pgTable,
  text,
  timestamp,
  uuid,
  jsonb,
  index,
} from "drizzle-orm/pg-core";
import { courses } from "./courses";
import { students } from "./students";

export const analyticsEvents = pgTable(
  "analytics_events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    courseId: uuid("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),
    studentId: uuid("student_id").references(() => students.id, {
      onDelete: "set null",
    }),
    sessionId: text("session_id"),
    eventType: text("event_type").notNull(), // chat_started, message_sent, source_clicked, etc.
    eventData: jsonb("event_data").$type<Record<string, unknown>>(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("analytics_events_course_id_idx").on(table.courseId),
    index("analytics_events_event_type_idx").on(table.eventType),
    index("analytics_events_created_at_idx").on(table.createdAt),
  ]
);

export type AnalyticsEvent = typeof analyticsEvents.$inferSelect;
export type NewAnalyticsEvent = typeof analyticsEvents.$inferInsert;

// Event type constants
export const EVENT_TYPES = {
  CHAT_STARTED: "chat_started",
  MESSAGE_SENT: "message_sent",
  MESSAGE_RECEIVED: "message_received",
  SOURCE_CLICKED: "source_clicked",
  WIDGET_OPENED: "widget_opened",
  WIDGET_CLOSED: "widget_closed",
  MODULE_VIEWED: "module_viewed",
  CONTENT_VIEWED: "content_viewed",
} as const;

export type EventType = (typeof EVENT_TYPES)[keyof typeof EVENT_TYPES];
