import OpenAI from "openai";

// Validate API key at module load time
const apiKey = process.env.OPENAI_API_KEY;
if (!apiKey) {
  throw new Error(
    "OPENAI_API_KEY environment variable is required for embeddings. " +
    "Please set it in your .env.local file."
  );
}

const openai = new OpenAI({ apiKey });

// OpenAI text-embedding-3-small produces 1536-dimensional vectors
export const EMBEDDING_MODEL = "text-embedding-3-small";
export const EMBEDDING_DIMENSIONS = 1536;

export interface EmbeddingResult {
  embedding: number[];
  tokenCount: number;
}

export async function generateEmbedding(text: string): Promise<EmbeddingResult> {
  try {
    const response = await openai.embeddings.create({
      model: EMBEDDING_MODEL,
      input: text,
    });

    return {
      embedding: response.data[0].embedding,
      tokenCount: response.usage.total_tokens,
    };
  } catch (error) {
    console.error("Embedding generation error:", error);
    throw new Error(
      `Failed to generate embedding: ${error instanceof Error ? error.message : "Unknown error"}`
    );
  }
}

export async function generateEmbeddings(
  texts: string[]
): Promise<EmbeddingResult[]> {
  if (texts.length === 0) {
    return [];
  }

  // OpenAI allows batching up to 2048 inputs
  const BATCH_SIZE = 100;
  const results: EmbeddingResult[] = [];

  for (let i = 0; i < texts.length; i += BATCH_SIZE) {
    const batch = texts.slice(i, i + BATCH_SIZE);

    try {
      const response = await openai.embeddings.create({
        model: EMBEDDING_MODEL,
        input: batch,
      });

      // Calculate approximate tokens per input
      const avgTokens = Math.ceil(response.usage.total_tokens / batch.length);

      for (const data of response.data) {
        results.push({
          embedding: data.embedding,
          tokenCount: avgTokens,
        });
      }
    } catch (error) {
      console.error("Batch embedding error:", error);
      throw new Error(
        `Failed to generate embeddings: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  return results;
}

// Utility to format embedding for Supabase pgvector
export function formatEmbeddingForDB(embedding: number[]): string {
  return `[${embedding.join(",")}]`;
}
