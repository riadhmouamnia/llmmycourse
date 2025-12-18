import { relations } from "drizzle-orm";
import { users } from "./users";
import { courses, courseSettings } from "./courses";
import { modules } from "./modules";
import { contentItems, contentChunks } from "./content";
import { students } from "./students";
import { conversations, messages } from "./conversations";
import { analyticsEvents } from "./analytics";
import { apiKeys } from "./api-keys";
import { subscriptions } from "./subscriptions";

// User relations
export const usersRelations = relations(users, ({ many, one }) => ({
  courses: many(courses),
  apiKeys: many(apiKeys),
  subscription: one(subscriptions, {
    fields: [users.id],
    references: [subscriptions.userId],
  }),
}));

// Course relations
export const coursesRelations = relations(courses, ({ one, many }) => ({
  user: one(users, {
    fields: [courses.userId],
    references: [users.id],
  }),
  settings: one(courseSettings, {
    fields: [courses.id],
    references: [courseSettings.courseId],
  }),
  modules: many(modules),
  students: many(students),
  conversations: many(conversations),
  contentChunks: many(contentChunks),
  analyticsEvents: many(analyticsEvents),
}));

// Course settings relations
export const courseSettingsRelations = relations(courseSettings, ({ one }) => ({
  course: one(courses, {
    fields: [courseSettings.courseId],
    references: [courses.id],
  }),
}));

// Module relations
export const modulesRelations = relations(modules, ({ one, many }) => ({
  course: one(courses, {
    fields: [modules.courseId],
    references: [courses.id],
  }),
  contentItems: many(contentItems),
}));

// Content item relations
export const contentItemsRelations = relations(
  contentItems,
  ({ one, many }) => ({
    module: one(modules, {
      fields: [contentItems.moduleId],
      references: [modules.id],
    }),
    chunks: many(contentChunks),
  })
);

// Content chunk relations
export const contentChunksRelations = relations(contentChunks, ({ one }) => ({
  contentItem: one(contentItems, {
    fields: [contentChunks.contentItemId],
    references: [contentItems.id],
  }),
  course: one(courses, {
    fields: [contentChunks.courseId],
    references: [courses.id],
  }),
}));

// Student relations
export const studentsRelations = relations(students, ({ one, many }) => ({
  course: one(courses, {
    fields: [students.courseId],
    references: [courses.id],
  }),
  conversations: many(conversations),
  analyticsEvents: many(analyticsEvents),
}));

// Conversation relations
export const conversationsRelations = relations(
  conversations,
  ({ one, many }) => ({
    course: one(courses, {
      fields: [conversations.courseId],
      references: [courses.id],
    }),
    student: one(students, {
      fields: [conversations.studentId],
      references: [students.id],
    }),
    messages: many(messages),
  })
);

// Message relations
export const messagesRelations = relations(messages, ({ one }) => ({
  conversation: one(conversations, {
    fields: [messages.conversationId],
    references: [conversations.id],
  }),
}));

// Analytics events relations
export const analyticsEventsRelations = relations(
  analyticsEvents,
  ({ one }) => ({
    course: one(courses, {
      fields: [analyticsEvents.courseId],
      references: [courses.id],
    }),
    student: one(students, {
      fields: [analyticsEvents.studentId],
      references: [students.id],
    }),
  })
);

// API keys relations
export const apiKeysRelations = relations(apiKeys, ({ one }) => ({
  user: one(users, {
    fields: [apiKeys.userId],
    references: [users.id],
  }),
  course: one(courses, {
    fields: [apiKeys.courseId],
    references: [courses.id],
  }),
}));

// Subscriptions relations
export const subscriptionsRelations = relations(subscriptions, ({ one }) => ({
  user: one(users, {
    fields: [subscriptions.userId],
    references: [users.id],
  }),
}));
