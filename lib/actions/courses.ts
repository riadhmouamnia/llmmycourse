"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { nanoid } from "nanoid";
import {
  createCourseSchema,
  updateCourseSchema,
  courseSettingsSchema,
  type CreateCourseInput,
  type UpdateCourseInput,
  type CourseSettingsInput,
} from "@/lib/validations/course";

// Helper to generate a URL-friendly slug
function generateSlug(title: string): string {
  const baseSlug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .substring(0, 50);
  return `${baseSlug}-${nanoid(6)}`;
}

export async function createCourse(input: CreateCourseInput) {
  const supabase = await createClient();

  // Validate input
  const validatedData = createCourseSchema.parse(input);

  // Get current user
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Unauthorized");
  }

  // Check if user exists in users table, if not create them
  const { data: existingUser } = await supabase
    .from("users")
    .select("id")
    .eq("id", user.id)
    .single();

  if (!existingUser) {
    const { error: userError } = await supabase.from("users").insert({
      id: user.id,
      email: user.email!,
      name: user.user_metadata?.name || null,
      avatar_url: user.user_metadata?.avatar_url || null,
    });

    if (userError) {
      console.error("Error creating user:", userError);
      throw new Error("Failed to create user profile");
    }
  }

  // Generate slug
  const slug = generateSlug(validatedData.title);

  // Create course
  const { data: course, error } = await supabase
    .from("courses")
    .insert({
      user_id: user.id,
      title: validatedData.title,
      description: validatedData.description || null,
      slug,
    })
    .select()
    .single();

  if (error) {
    console.error("Error creating course:", error);
    throw new Error("Failed to create course");
  }

  // Create default course settings
  const { error: settingsError } = await supabase.from("course_settings").insert({
    course_id: course.id,
  });

  if (settingsError) {
    console.error("Error creating course settings:", settingsError);
    // Don't throw, course was still created
  }

  revalidatePath("/dashboard/courses");
  redirect(`/dashboard/courses/${course.id}`);
}

export async function updateCourse(input: UpdateCourseInput) {
  const supabase = await createClient();

  // Validate input
  const validatedData = updateCourseSchema.parse(input);

  // Get current user
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Unauthorized");
  }

  // Verify ownership before update
  const { data: course } = await supabase
    .from("courses")
    .select("user_id")
    .eq("id", validatedData.id)
    .single();

  if (!course || course.user_id !== user.id) {
    throw new Error("Unauthorized: You do not own this course");
  }

  // Update course
  const updateData: Record<string, unknown> = {};
  if (validatedData.title !== undefined) updateData.title = validatedData.title;
  if (validatedData.description !== undefined)
    updateData.description = validatedData.description;
  if (validatedData.isPublished !== undefined)
    updateData.is_published = validatedData.isPublished;

  const { error } = await supabase
    .from("courses")
    .update(updateData)
    .eq("id", validatedData.id);

  if (error) {
    console.error("Error updating course:", error);
    throw new Error("Failed to update course");
  }

  revalidatePath(`/dashboard/courses/${validatedData.id}`);
  revalidatePath("/dashboard/courses");
}

export async function deleteCourse(courseId: string) {
  const supabase = await createClient();

  // Get current user
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Unauthorized");
  }

  // Verify ownership before delete
  const { data: course } = await supabase
    .from("courses")
    .select("user_id")
    .eq("id", courseId)
    .single();

  if (!course || course.user_id !== user.id) {
    throw new Error("Unauthorized: You do not own this course");
  }

  // Delete course
  const { error } = await supabase.from("courses").delete().eq("id", courseId);

  if (error) {
    console.error("Error deleting course:", error);
    throw new Error("Failed to delete course");
  }

  revalidatePath("/dashboard/courses");
  redirect("/dashboard/courses");
}

export async function updateCourseSettings(input: CourseSettingsInput) {
  const supabase = await createClient();

  // Validate input
  const validatedData = courseSettingsSchema.parse(input);

  // Get current user
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Unauthorized");
  }

  // Verify ownership before update
  const { data: course } = await supabase
    .from("courses")
    .select("user_id")
    .eq("id", validatedData.courseId)
    .single();

  if (!course || course.user_id !== user.id) {
    throw new Error("Unauthorized: You do not own this course");
  }

  // Build update object
  const updateData: Record<string, unknown> = {};
  if (validatedData.aiModel !== undefined)
    updateData.ai_model = validatedData.aiModel;
  if (validatedData.aiProvider !== undefined)
    updateData.ai_provider = validatedData.aiProvider;
  if (validatedData.temperature !== undefined)
    updateData.temperature = validatedData.temperature;
  if (validatedData.systemPrompt !== undefined)
    updateData.system_prompt = validatedData.systemPrompt;
  if (validatedData.welcomeMessage !== undefined)
    updateData.welcome_message = validatedData.welcomeMessage;
  if (validatedData.widgetPrimaryColor !== undefined)
    updateData.widget_primary_color = validatedData.widgetPrimaryColor;
  if (validatedData.widgetPosition !== undefined)
    updateData.widget_position = validatedData.widgetPosition;
  if (validatedData.allowedDomains !== undefined)
    updateData.allowed_domains = validatedData.allowedDomains;

  // Update settings (RLS will ensure user owns the course)
  const { error } = await supabase
    .from("course_settings")
    .update(updateData)
    .eq("course_id", validatedData.courseId);

  if (error) {
    console.error("Error updating course settings:", error);
    throw new Error("Failed to update course settings");
  }

  revalidatePath(`/dashboard/courses/${validatedData.courseId}/settings`);
}

export async function getCourse(courseId: string) {
  const supabase = await createClient();

  const { data: course, error } = await supabase
    .from("courses")
    .select(
      `
      *,
      course_settings (*),
      modules (
        *,
        content_items (*)
      )
    `
    )
    .eq("id", courseId)
    .single();

  if (error) {
    console.error("Error fetching course:", error);
    return null;
  }

  return course;
}

export async function publishCourse(courseId: string, publish: boolean) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Unauthorized");
  }

  // Verify ownership before publish
  const { data: course } = await supabase
    .from("courses")
    .select("user_id")
    .eq("id", courseId)
    .single();

  if (!course || course.user_id !== user.id) {
    throw new Error("Unauthorized: You do not own this course");
  }

  const { error } = await supabase
    .from("courses")
    .update({ is_published: publish })
    .eq("id", courseId);

  if (error) {
    console.error("Error publishing course:", error);
    throw new Error("Failed to publish course");
  }

  revalidatePath(`/dashboard/courses/${courseId}`);
  revalidatePath("/dashboard/courses");
}
