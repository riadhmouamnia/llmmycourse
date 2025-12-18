import { createClient } from "@/lib/supabase/server";
import { generateEmbedding, formatEmbeddingForDB } from "@/lib/ai/embeddings";
import type { RetrievedChunk } from "@/lib/ai/types";

export interface RetrievalOptions {
  courseId: string;
  query: string;
  topK?: number;
  similarityThreshold?: number;
  moduleId?: string; // Optional filter by module
}

export interface RetrievalResult {
  chunks: RetrievedChunk[];
  queryEmbedding: number[];
}

export async function retrieveRelevantChunks(
  options: RetrievalOptions
): Promise<RetrievalResult> {
  const {
    courseId,
    query,
    topK = 5,
    similarityThreshold = 0.5,
    moduleId,
  } = options;

  // Generate embedding for the query
  const { embedding: queryEmbedding } = await generateEmbedding(query);

  const supabase = await createClient();

  // Build the vector similarity search query using pgvector
  // We use cosine similarity via the <=> operator (cosine distance)
  // Cosine distance = 1 - cosine_similarity, so we need to convert
  const embeddingVector = formatEmbeddingForDB(queryEmbedding);

  let rpcQuery = supabase.rpc("match_content_chunks", {
    query_embedding: embeddingVector,
    match_course_id: courseId,
    match_threshold: 1 - similarityThreshold, // Convert similarity to distance
    match_count: topK,
    filter_module_id: moduleId || null,
  });

  const { data, error } = await rpcQuery;

  if (error) {
    console.error("Vector search error:", error);
    throw new Error(`Failed to retrieve relevant chunks: ${error.message}`);
  }

  // Transform results to our format
  const chunks: RetrievedChunk[] = (data || []).map(
    (row: {
      id: string;
      content: string;
      content_item_id: string;
      content_item_title: string;
      chunk_index: number;
      similarity: number;
      metadata: { page_number?: number; section?: string } | null;
    }) => ({
      id: row.id,
      content: row.content,
      contentItemId: row.content_item_id,
      contentItemTitle: row.content_item_title,
      chunkIndex: row.chunk_index,
      similarity: row.similarity,
      metadata: row.metadata
        ? {
            pageNumber: row.metadata.page_number,
            section: row.metadata.section,
          }
        : undefined,
    })
  );

  return {
    chunks,
    queryEmbedding,
  };
}

// SQL function that needs to be created in Supabase
// This should be added to the migration
export const MATCH_CHUNKS_FUNCTION = `
CREATE OR REPLACE FUNCTION match_content_chunks(
  query_embedding vector(1536),
  match_course_id uuid,
  match_threshold float DEFAULT 0.5,
  match_count int DEFAULT 5,
  filter_module_id uuid DEFAULT NULL
)
RETURNS TABLE (
  id uuid,
  content text,
  content_item_id uuid,
  content_item_title text,
  chunk_index int,
  similarity float,
  metadata jsonb
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    cc.id,
    cc.content,
    cc.content_item_id,
    ci.title as content_item_title,
    cc.chunk_index,
    1 - (cc.embedding <=> query_embedding) as similarity,
    cc.metadata
  FROM content_chunks cc
  JOIN content_items ci ON ci.id = cc.content_item_id
  JOIN modules m ON m.id = ci.module_id
  WHERE cc.course_id = match_course_id
    AND (filter_module_id IS NULL OR ci.module_id = filter_module_id)
    AND 1 - (cc.embedding <=> query_embedding) > match_threshold
  ORDER BY cc.embedding <=> query_embedding
  LIMIT match_count;
END;
$$;
`;
