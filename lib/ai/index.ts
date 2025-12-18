import type { LLMClient, LLMProvider } from "./types";
import { AnthropicClient } from "./providers/anthropic";
import { OpenAIClient } from "./providers/openai";

// Cache clients to avoid recreating them
const clientCache: Map<LLMProvider, LLMClient> = new Map();

export function getLLMClient(provider: LLMProvider = "anthropic"): LLMClient {
  // Check cache first
  const cached = clientCache.get(provider);
  if (cached) {
    return cached;
  }

  // Create new client
  let client: LLMClient;
  switch (provider) {
    case "anthropic":
      client = new AnthropicClient();
      break;
    case "openai":
      client = new OpenAIClient();
      break;
    default:
      throw new Error(`Unknown LLM provider: ${provider}`);
  }

  // Cache and return
  clientCache.set(provider, client);
  return client;
}

// Re-export types and utilities
export * from "./types";
export * from "./embeddings";
