import {
  pgTable,
  text,
  timestamp,
  uuid,
  jsonb,
  integer,
  index,
} from "drizzle-orm/pg-core";
import { courses } from "./courses";
import { students } from "./students";

export const conversations = pgTable(
  "conversations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    courseId: uuid("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),
    studentId: uuid("student_id").references(() => students.id, {
      onDelete: "set null",
    }),
    sessionId: text("session_id"), // For anonymous/widget users
    title: text("title"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    index("conversations_course_id_idx").on(table.courseId),
    index("conversations_student_id_idx").on(table.studentId),
    index("conversations_session_id_idx").on(table.sessionId),
  ]
);

export const messages = pgTable(
  "messages",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    conversationId: uuid("conversation_id")
      .notNull()
      .references(() => conversations.id, { onDelete: "cascade" }),
    role: text("role").notNull(), // user, assistant, system
    content: text("content").notNull(),
    // Citation references to content chunks
    citations: jsonb("citations").$type<Citation[]>(),
    // Token usage tracking
    promptTokens: integer("prompt_tokens"),
    completionTokens: integer("completion_tokens"),
    // Response metrics
    responseTimeMs: integer("response_time_ms"),
    metadata: jsonb("metadata").$type<Record<string, unknown>>(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("messages_conversation_id_idx").on(table.conversationId)]
);

export interface Citation {
  chunkId: string;
  contentItemTitle: string;
  moduleTitle: string;
  snippet: string;
  relevanceScore?: number;
}

export type Conversation = typeof conversations.$inferSelect;
export type NewConversation = typeof conversations.$inferInsert;
export type Message = typeof messages.$inferSelect;
export type NewMessage = typeof messages.$inferInsert;
