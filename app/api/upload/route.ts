import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  ALLOWED_MIME_TYPES,
  MAX_FILE_SIZE,
  getFileType,
} from "@/lib/storage/supabase-storage";
import { checkRateLimit, rateLimitResponse, RATE_LIMITS } from "@/lib/rate-limit";

const BUCKET_NAME = "course-content";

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
    const rateLimitResult = checkRateLimit(`upload:${user.id}`, RATE_LIMITS.upload);
    if (!rateLimitResult.success) {
      return rateLimitResponse(rateLimitResult.resetTime);
    }

    // Parse form data
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const courseId = formData.get("courseId") as string | null;
    const moduleId = formData.get("moduleId") as string | null;
    const title = formData.get("title") as string | null;

    if (!file || !courseId || !moduleId) {
      return NextResponse.json(
        { error: "Missing required fields: file, courseId, moduleId" },
        { status: 400 }
      );
    }

    // Validate file type
    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      return NextResponse.json(
        {
          error: `Invalid file type. Allowed types: PDF, DOCX, TXT, MD`,
        },
        { status: 400 }
      );
    }

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: `File too large. Maximum size is 50MB` },
        { status: 400 }
      );
    }

    // Verify user owns the course
    const { data: course, error: courseError } = await supabase
      .from("courses")
      .select("id, user_id")
      .eq("id", courseId)
      .single();

    if (courseError || !course) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }

    if (course.user_id !== user.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    // Verify module belongs to course
    const { data: module, error: moduleError } = await supabase
      .from("modules")
      .select("id")
      .eq("id", moduleId)
      .eq("course_id", courseId)
      .single();

    if (moduleError || !module) {
      return NextResponse.json({ error: "Module not found" }, { status: 404 });
    }

    // Generate unique filename
    const timestamp = Date.now();
    const sanitizedName = file.name.replace(/[^a-zA-Z0-9.-]/g, "_");
    const storagePath = `${courseId}/${moduleId}/${timestamp}-${sanitizedName}`;

    // Upload to Supabase Storage
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(storagePath, file, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      console.error("Storage upload error:", uploadError);
      return NextResponse.json(
        { error: `Upload failed: ${uploadError.message}` },
        { status: 500 }
      );
    }

    // Get highest order in module
    const { data: existingItems } = await supabase
      .from("content_items")
      .select("order")
      .eq("module_id", moduleId)
      .order("order", { ascending: false })
      .limit(1);

    const nextOrder = (existingItems?.[0]?.order ?? -1) + 1;

    // Create content item record
    const { data: contentItem, error: contentError } = await supabase
      .from("content_items")
      .insert({
        module_id: moduleId,
        title: title || file.name.replace(/\.[^/.]+$/, ""),
        type: getFileType(file.type),
        original_filename: file.name,
        storage_path: uploadData.path,
        mime_type: file.type,
        size_bytes: file.size,
        processing_status: "pending",
        order: nextOrder,
      })
      .select()
      .single();

    if (contentError) {
      console.error("Content item creation error:", contentError);
      // Try to delete uploaded file
      await supabase.storage.from(BUCKET_NAME).remove([uploadData.path]);
      return NextResponse.json(
        { error: "Failed to create content record" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      contentItem: {
        id: contentItem.id,
        title: contentItem.title,
        type: contentItem.type,
        processingStatus: contentItem.processing_status,
      },
    });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
