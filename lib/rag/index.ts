import { getLLMClient } from "@/lib/ai";
import type { Message, LLMProvider, CourseSettings, RetrievedChunk } from "@/lib/ai/types";
import { retrieveRelevantChunks } from "./retriever";
import {
  buildSystemPrompt,
  buildMessages,
  extractCitations,
  type CitationInfo,
} from "./prompt-builder";

export interface RAGQueryOptions {
  courseId: string;
  courseTitle: string;
  query: string;
  conversationHistory?: Message[];
  moduleId?: string;
  moduleTitle?: string;
  settings?: CourseSettings;
}

export interface RAGResponse {
  content: string;
  citations: CitationInfo[];
  chunks: RetrievedChunk[];
}

export async function queryRAG(options: RAGQueryOptions): Promise<RAGResponse> {
  const {
    courseId,
    courseTitle,
    query,
    conversationHistory = [],
    moduleId,
    moduleTitle,
    settings,
  } = options;

  // Retrieve relevant chunks
  const { chunks } = await retrieveRelevantChunks({
    courseId,
    query,
    topK: settings?.maxContextChunks || 5,
    moduleId,
  });

  // Build the system prompt with context
  const systemPrompt = buildSystemPrompt({
    chunks,
    courseTitle,
    moduleTitle,
    settings,
  });

  // Build full message array
  const messages = buildMessages(conversationHistory, query, systemPrompt);

  // Get LLM client based on settings
  const provider: LLMProvider = settings?.llmProvider || "anthropic";
  const client = getLLMClient(provider);

  // Get response from LLM
  const response = await client.chat(messages, {
    model: settings?.modelId,
    temperature: settings?.temperature,
  });

  // Extract citations from chunks
  const citations = extractCitations(chunks);

  return {
    content: response.content,
    citations,
    chunks,
  };
}

export interface StreamRAGEvent {
  type: "token" | "complete" | "error";
  content: string;
  citations?: CitationInfo[];
  chunks?: RetrievedChunk[];
  error?: string;
}

export async function* streamRAGQuery(
  options: RAGQueryOptions
): AsyncGenerator<StreamRAGEvent> {
  const {
    courseId,
    courseTitle,
    query,
    conversationHistory = [],
    moduleId,
    moduleTitle,
    settings,
  } = options;

  let chunks: RetrievedChunk[] = [];

  // Retrieve relevant chunks with error handling
  try {
    const result = await retrieveRelevantChunks({
      courseId,
      query,
      topK: settings?.maxContextChunks || 5,
      moduleId,
    });
    chunks = result.chunks;
  } catch (error) {
    console.error("RAG retrieval error:", error);
    yield {
      type: "error",
      content: "",
      error: error instanceof Error ? error.message : "Failed to retrieve relevant content",
    };
    return;
  }

  // Build the system prompt with context
  const systemPrompt = buildSystemPrompt({
    chunks,
    courseTitle,
    moduleTitle,
    settings,
  });

  // Build full message array
  const messages = buildMessages(conversationHistory, query, systemPrompt);

  // Get LLM client based on settings
  const provider: LLMProvider = settings?.llmProvider || "anthropic";

  let client;
  try {
    client = getLLMClient(provider);
  } catch (error) {
    console.error("LLM client initialization error:", error);
    yield {
      type: "error",
      content: "",
      error: error instanceof Error ? error.message : "Failed to initialize AI provider",
    };
    return;
  }

  // Stream response from LLM with error handling
  let fullContent = "";
  try {
    for await (const token of client.streamChat(messages, {
      model: settings?.modelId,
      temperature: settings?.temperature,
    })) {
      fullContent += token;
      yield { type: "token", content: token };
    }
  } catch (error) {
    console.error("LLM streaming error:", error);
    // If we have partial content, yield it before the error
    if (fullContent) {
      yield {
        type: "error",
        content: fullContent,
        error: error instanceof Error ? error.message : "Streaming interrupted",
        chunks,
      };
    } else {
      yield {
        type: "error",
        content: "",
        error: error instanceof Error ? error.message : "Failed to generate response",
      };
    }
    return;
  }

  // Extract citations from chunks
  const citations = extractCitations(chunks);

  yield {
    type: "complete",
    content: fullContent,
    citations,
    chunks,
  };
}

// Re-export utilities
export * from "./retriever";
export * from "./prompt-builder";
