import Anthropic from "@anthropic-ai/sdk";
import type {
  LLMClient,
  Message,
  ChatCompletionOptions,
  StreamingChatOptions,
  ChatResponse,
} from "../types";

const DEFAULT_MODEL = "claude-sonnet-4-20250514";
const DEFAULT_MAX_TOKENS = 4096;

export class AnthropicClient implements LLMClient {
  private client: Anthropic;

  constructor() {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      throw new Error(
        "ANTHROPIC_API_KEY environment variable is required. " +
        "Please set it in your .env.local file."
      );
    }

    this.client = new Anthropic({ apiKey });
  }

  async chat(
    messages: Message[],
    options?: ChatCompletionOptions
  ): Promise<ChatResponse> {
    const systemPrompt = options?.systemPrompt || messages.find(m => m.role === "system")?.content;
    const chatMessages = messages.filter(m => m.role !== "system");

    const response = await this.client.messages.create({
      model: options?.model || DEFAULT_MODEL,
      max_tokens: options?.maxTokens || DEFAULT_MAX_TOKENS,
      temperature: options?.temperature ?? 0.7,
      system: systemPrompt,
      messages: chatMessages.map((m) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      })),
    });

    const textContent = response.content.find((c) => c.type === "text");

    return {
      content: textContent?.text || "",
      finishReason: response.stop_reason || "stop",
      usage: {
        promptTokens: response.usage.input_tokens,
        completionTokens: response.usage.output_tokens,
        totalTokens: response.usage.input_tokens + response.usage.output_tokens,
      },
    };
  }

  async *streamChat(
    messages: Message[],
    options?: StreamingChatOptions
  ): AsyncIterable<string> {
    const systemPrompt = options?.systemPrompt || messages.find(m => m.role === "system")?.content;
    const chatMessages = messages.filter(m => m.role !== "system");

    const stream = await this.client.messages.stream({
      model: options?.model || DEFAULT_MODEL,
      max_tokens: options?.maxTokens || DEFAULT_MAX_TOKENS,
      temperature: options?.temperature ?? 0.7,
      system: systemPrompt,
      messages: chatMessages.map((m) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      })),
    });

    let fullText = "";

    for await (const event of stream) {
      if (
        event.type === "content_block_delta" &&
        event.delta.type === "text_delta"
      ) {
        const token = event.delta.text;
        fullText += token;
        options?.onToken?.(token);
        yield token;
      }
    }

    options?.onComplete?.(fullText);
  }
}
