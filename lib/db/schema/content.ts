import {
  pgTable,
  text,
  timestamp,
  uuid,
  integer,
  jsonb,
  index,
  vector,
} from "drizzle-orm/pg-core";
import { modules } from "./modules";
import { courses } from "./courses";

// Content types: pdf, docx, txt, md
export const contentItems = pgTable("content_items", {
  id: uuid("id").primaryKey().defaultRandom(),
  moduleId: uuid("module_id")
    .notNull()
    .references(() => modules.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  type: text("type").notNull(), // pdf, docx, txt, md
  originalFilename: text("original_filename"),
  storagePath: text("storage_path"), // Supabase Storage path
  mimeType: text("mime_type"),
  sizeBytes: integer("size_bytes"),
  processingStatus: text("processing_status").default("pending").notNull(), // pending, processing, completed, failed
  processingError: text("processing_error"),
  metadata: jsonb("metadata").$type<ContentItemMetadata>(),
  order: integer("order").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Content chunks for RAG with vector embeddings
export const contentChunks = pgTable(
  "content_chunks",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    contentItemId: uuid("content_item_id")
      .notNull()
      .references(() => contentItems.id, { onDelete: "cascade" }),
    courseId: uuid("course_id")
      .notNull()
      .references(() => courses.id, { onDelete: "cascade" }),
    chunkIndex: integer("chunk_index").notNull(),
    content: text("content").notNull(),
    // OpenAI text-embedding-3-small produces 1536-dimensional vectors
    embedding: vector("embedding", { dimensions: 1536 }),
    tokenCount: integer("token_count"),
    metadata: jsonb("metadata").$type<ChunkMetadata>(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("content_chunks_course_id_idx").on(table.courseId),
    index("content_chunks_content_item_id_idx").on(table.contentItemId),
    // HNSW index for fast vector similarity search
    index("content_chunks_embedding_idx").using(
      "hnsw",
      table.embedding.op("vector_cosine_ops")
    ),
  ]
);

// Type definitions for metadata
export interface ContentItemMetadata {
  pageCount?: number;
  wordCount?: number;
  extractedAt?: string;
  [key: string]: unknown;
}

export interface ChunkMetadata {
  moduleTitle?: string;
  itemTitle?: string;
  pageNumber?: number;
  startOffset?: number;
  endOffset?: number;
  [key: string]: unknown;
}

export type ContentItem = typeof contentItems.$inferSelect;
export type NewContentItem = typeof contentItems.$inferInsert;
export type ContentChunk = typeof contentChunks.$inferSelect;
export type NewContentChunk = typeof contentChunks.$inferInsert;
