export type LLMProvider = "openai" | "anthropic";

export interface Message {
  role: "user" | "assistant" | "system";
  content: string;
}

export interface ChatCompletionOptions {
  model?: string;
  temperature?: number;
  maxTokens?: number;
  systemPrompt?: string;
}

export interface StreamingChatOptions extends ChatCompletionOptions {
  onToken?: (token: string) => void;
  onComplete?: (fullText: string) => void;
}

export interface ChatResponse {
  content: string;
  finishReason: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
}

export interface LLMClient {
  chat(messages: Message[], options?: ChatCompletionOptions): Promise<ChatResponse>;
  streamChat(
    messages: Message[],
    options?: StreamingChatOptions
  ): AsyncIterable<string>;
}

export interface RetrievedChunk {
  id: string;
  content: string;
  contentItemId: string;
  contentItemTitle: string;
  chunkIndex: number;
  similarity: number;
  metadata?: {
    pageNumber?: number;
    section?: string;
  };
}

export interface RAGContext {
  chunks: RetrievedChunk[];
  query: string;
  courseId: string;
}

export interface CourseSettings {
  llmProvider: LLMProvider;
  modelId?: string;
  temperature?: number;
  systemPrompt?: string;
  maxContextChunks?: number;
}
