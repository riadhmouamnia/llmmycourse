import OpenAI from "openai";
import type {
  LLMClient,
  Message,
  ChatCompletionOptions,
  StreamingChatOptions,
  ChatResponse,
} from "../types";

const DEFAULT_MODEL = "gpt-4o";
const DEFAULT_MAX_TOKENS = 4096;

export class OpenAIClient implements LLMClient {
  private client: OpenAI;

  constructor() {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error(
        "OPENAI_API_KEY environment variable is required. " +
        "Please set it in your .env.local file."
      );
    }

    this.client = new OpenAI({ apiKey });
  }

  async chat(
    messages: Message[],
    options?: ChatCompletionOptions
  ): Promise<ChatResponse> {
    const chatMessages: OpenAI.ChatCompletionMessageParam[] = [];

    // Add system prompt if provided
    if (options?.systemPrompt) {
      chatMessages.push({
        role: "system",
        content: options.systemPrompt,
      });
    }

    // Add remaining messages
    for (const msg of messages) {
      chatMessages.push({
        role: msg.role,
        content: msg.content,
      });
    }

    const response = await this.client.chat.completions.create({
      model: options?.model || DEFAULT_MODEL,
      max_tokens: options?.maxTokens || DEFAULT_MAX_TOKENS,
      temperature: options?.temperature ?? 0.7,
      messages: chatMessages,
    });

    const choice = response.choices[0];

    return {
      content: choice.message.content || "",
      finishReason: choice.finish_reason || "stop",
      usage: response.usage
        ? {
            promptTokens: response.usage.prompt_tokens,
            completionTokens: response.usage.completion_tokens,
            totalTokens: response.usage.total_tokens,
          }
        : undefined,
    };
  }

  async *streamChat(
    messages: Message[],
    options?: StreamingChatOptions
  ): AsyncIterable<string> {
    const chatMessages: OpenAI.ChatCompletionMessageParam[] = [];

    // Add system prompt if provided
    if (options?.systemPrompt) {
      chatMessages.push({
        role: "system",
        content: options.systemPrompt,
      });
    }

    // Add remaining messages
    for (const msg of messages) {
      chatMessages.push({
        role: msg.role,
        content: msg.content,
      });
    }

    const stream = await this.client.chat.completions.create({
      model: options?.model || DEFAULT_MODEL,
      max_tokens: options?.maxTokens || DEFAULT_MAX_TOKENS,
      temperature: options?.temperature ?? 0.7,
      messages: chatMessages,
      stream: true,
    });

    let fullText = "";

    for await (const chunk of stream) {
      const token = chunk.choices[0]?.delta?.content;
      if (token) {
        fullText += token;
        options?.onToken?.(token);
        yield token;
      }
    }

    options?.onComplete?.(fullText);
  }
}
