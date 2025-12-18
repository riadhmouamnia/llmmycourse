import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { processContentItem } from "@/lib/processing";
import { checkRateLimit, rateLimitResponse, RATE_LIMITS } from "@/lib/rate-limit";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();

    // Check authentication
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Check rate limit
    const rateLimitResult = checkRateLimit(`process:${user.id}`, RATE_LIMITS.process);
    if (!rateLimitResult.success) {
      return rateLimitResponse(rateLimitResult.resetTime);
    }

    const { contentItemId } = await request.json();

    if (!contentItemId) {
      return NextResponse.json(
        { error: "Missing contentItemId" },
        { status: 400 }
      );
    }

    // Verify user owns the content item via module -> course relationship
    const { data: contentItem, error: fetchError } = await supabase
      .from("content_items")
      .select(
        `
        id,
        processing_status,
        modules!inner (
          courses!inner (
            user_id
          )
        )
      `
      )
      .eq("id", contentItemId)
      .single();

    if (fetchError || !contentItem) {
      return NextResponse.json(
        { error: "Content item not found" },
        { status: 404 }
      );
    }

    // Type assertion for nested Supabase query result
    const moduleData = contentItem.modules as unknown as { courses: { user_id: string } };
    const courseUserId = moduleData?.courses?.user_id;

    if (courseUserId !== user.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    // Check if already processing
    if (contentItem.processing_status === "processing") {
      return NextResponse.json(
        { error: "Content is already being processed" },
        { status: 400 }
      );
    }

    // Process the content item
    const result = await processContentItem(contentItemId);

    return NextResponse.json({
      success: result.success,
      chunksCreated: result.chunksCreated,
      error: result.error,
    });
  } catch (error) {
    console.error("Process error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
