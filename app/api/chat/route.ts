import { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { streamRAGQuery } from "@/lib/rag";
import type { Message, LLMProvider, CourseSettings } from "@/lib/ai/types";
import { checkRateLimit, rateLimitResponse, RATE_LIMITS } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const maxDuration = 60; // 60 seconds timeout

interface ChatRequest {
  courseId: string;
  message: string;
  conversationId?: string;
  moduleId?: string;
  sessionId?: string;
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();

    // Check authentication
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    }

    // Check rate limit
    const rateLimitResult = checkRateLimit(`chat:${user.id}`, RATE_LIMITS.chat);
    if (!rateLimitResult.success) {
      return rateLimitResponse(rateLimitResult.resetTime);
    }

    const body: ChatRequest = await request.json();
    const { courseId, message, conversationId, moduleId, sessionId } = body;

    if (!courseId || !message) {
      return new Response(
        JSON.stringify({ error: "Missing courseId or message" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    // Fetch course with settings
    const { data: course, error: courseError } = await supabase
      .from("courses")
      .select(
        `
        id,
        title,
        user_id,
        course_settings (
          ai_provider,
          ai_model,
          temperature,
          system_prompt
        )
      `
      )
      .eq("id", courseId)
      .single();

    if (courseError || !course) {
      return new Response(JSON.stringify({ error: "Course not found" }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      });
    }

    // Verify user owns the course
    if (course.user_id !== user.id) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 403,
        headers: { "Content-Type": "application/json" },
      });
    }

    // Get module title if moduleId provided
    let moduleTitle: string | undefined;
    if (moduleId) {
      const { data: moduleData } = await supabase
        .from("modules")
        .select("title")
        .eq("id", moduleId)
        .single();
      moduleTitle = moduleData?.title;
    }

    // Get or create conversation
    let activeConversationId = conversationId;
    if (!activeConversationId) {
      const { data: newConversation, error: convError } = await supabase
        .from("conversations")
        .insert({
          course_id: courseId,
          session_id: sessionId,
          title: message.slice(0, 100),
        })
        .select("id")
        .single();

      if (convError || !newConversation) {
        console.error("Failed to create conversation:", convError);
        return new Response(
          JSON.stringify({ error: "Failed to create conversation" }),
          { status: 500, headers: { "Content-Type": "application/json" } }
        );
      }
      activeConversationId = newConversation.id;
    }

    // Get conversation history
    const { data: historyData } = await supabase
      .from("messages")
      .select("role, content")
      .eq("conversation_id", activeConversationId)
      .order("created_at", { ascending: true })
      .limit(20); // Limit history to last 20 messages

    const conversationHistory: Message[] = (historyData || []).map((m) => ({
      role: m.role as "user" | "assistant",
      content: m.content,
    }));

    // Save user message
    await supabase.from("messages").insert({
      conversation_id: activeConversationId,
      role: "user",
      content: message,
    });

    // Build course settings
    const courseSettingsArray = course.course_settings as unknown as Array<{
      ai_provider: string;
      ai_model: string;
      temperature: number;
      system_prompt: string;
    }>;
    const settingsData = courseSettingsArray?.[0];

    const settings: CourseSettings = {
      llmProvider: (settingsData?.ai_provider as LLMProvider) || "anthropic",
      modelId: settingsData?.ai_model,
      temperature: settingsData?.temperature,
      systemPrompt: settingsData?.system_prompt,
    };

    // Create streaming response
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          let fullContent = "";
          let citations = null;

          for await (const chunk of streamRAGQuery({
            courseId,
            courseTitle: course.title,
            query: message,
            conversationHistory,
            moduleId,
            moduleTitle,
            settings,
          })) {
            if (chunk.type === "token") {
              fullContent += chunk.content;
              // Send token as Server-Sent Event
              const data = JSON.stringify({ type: "token", content: chunk.content });
              controller.enqueue(encoder.encode(`data: ${data}\n\n`));
            } else if (chunk.type === "complete") {
              citations = chunk.citations;
            }
          }

          // Save assistant message
          await supabase.from("messages").insert({
            conversation_id: activeConversationId,
            role: "assistant",
            content: fullContent,
            citations,
          });

          // Send completion event with citations
          const completeData = JSON.stringify({
            type: "complete",
            conversationId: activeConversationId,
            citations,
          });
          controller.enqueue(encoder.encode(`data: ${completeData}\n\n`));

          controller.close();
        } catch (error) {
          console.error("Stream error:", error);
          const errorData = JSON.stringify({
            type: "error",
            error: error instanceof Error ? error.message : "Unknown error",
          });
          controller.enqueue(encoder.encode(`data: ${errorData}\n\n`));
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (error) {
    console.error("Chat API error:", error);
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
