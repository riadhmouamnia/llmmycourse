"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const createModuleSchema = z.object({
  courseId: z.string().uuid(),
  title: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
});

const updateModuleSchema = z.object({
  id: z.string().uuid(),
  title: z.string().min(1).max(100).optional(),
  description: z.string().max(500).optional().nullable(),
  order: z.number().int().min(0).optional(),
});

export async function createModule(input: z.infer<typeof createModuleSchema>) {
  const supabase = await createClient();

  const validatedData = createModuleSchema.parse(input);

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Unauthorized");
  }

  // Verify ownership of the course
  const { data: course } = await supabase
    .from("courses")
    .select("user_id")
    .eq("id", validatedData.courseId)
    .single();

  if (!course || course.user_id !== user.id) {
    throw new Error("Unauthorized: You do not own this course");
  }

  // Get the highest order number for this course
  const { data: existingModules } = await supabase
    .from("modules")
    .select("order")
    .eq("course_id", validatedData.courseId)
    .order("order", { ascending: false })
    .limit(1);

  const nextOrder = (existingModules?.[0]?.order ?? -1) + 1;

  const { data: module, error } = await supabase
    .from("modules")
    .insert({
      course_id: validatedData.courseId,
      title: validatedData.title,
      description: validatedData.description || null,
      order: nextOrder,
    })
    .select()
    .single();

  if (error) {
    console.error("Error creating module:", error);
    throw new Error("Failed to create module");
  }

  revalidatePath(`/dashboard/courses/${validatedData.courseId}`);
  revalidatePath(`/dashboard/courses/${validatedData.courseId}/modules`);

  return module;
}

export async function updateModule(input: z.infer<typeof updateModuleSchema>) {
  const supabase = await createClient();

  const validatedData = updateModuleSchema.parse(input);

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Unauthorized");
  }

  // Verify ownership through module -> course relationship
  const { data: moduleData } = await supabase
    .from("modules")
    .select("course_id, courses!inner(user_id)")
    .eq("id", validatedData.id)
    .single();

  if (!moduleData) {
    throw new Error("Module not found");
  }

  const courseData = moduleData.courses as unknown as { user_id: string };
  if (courseData.user_id !== user.id) {
    throw new Error("Unauthorized: You do not own this module");
  }

  const updateData: Record<string, unknown> = {};
  if (validatedData.title !== undefined) updateData.title = validatedData.title;
  if (validatedData.description !== undefined)
    updateData.description = validatedData.description;
  if (validatedData.order !== undefined) updateData.order = validatedData.order;

  const { data: module, error } = await supabase
    .from("modules")
    .update(updateData)
    .eq("id", validatedData.id)
    .select("course_id")
    .single();

  if (error) {
    console.error("Error updating module:", error);
    throw new Error("Failed to update module");
  }

  revalidatePath(`/dashboard/courses/${module.course_id}`);
  revalidatePath(`/dashboard/courses/${module.course_id}/modules`);
}

export async function deleteModule(moduleId: string) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Unauthorized");
  }

  // Get course ID and verify ownership before deleting
  const { data: module } = await supabase
    .from("modules")
    .select("course_id, courses!inner(user_id)")
    .eq("id", moduleId)
    .single();

  if (!module) {
    throw new Error("Module not found");
  }

  const courseData = module.courses as unknown as { user_id: string };
  if (courseData.user_id !== user.id) {
    throw new Error("Unauthorized: You do not own this module");
  }

  const { error } = await supabase.from("modules").delete().eq("id", moduleId);

  if (error) {
    console.error("Error deleting module:", error);
    throw new Error("Failed to delete module");
  }

  revalidatePath(`/dashboard/courses/${module.course_id}`);
  revalidatePath(`/dashboard/courses/${module.course_id}/modules`);
}

export async function reorderModules(
  courseId: string,
  moduleOrders: { id: string; order: number }[]
) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Unauthorized");
  }

  // Verify ownership of the course
  const { data: course } = await supabase
    .from("courses")
    .select("user_id")
    .eq("id", courseId)
    .single();

  if (!course || course.user_id !== user.id) {
    throw new Error("Unauthorized: You do not own this course");
  }

  // Update each module's order
  for (const { id, order } of moduleOrders) {
    const { error } = await supabase
      .from("modules")
      .update({ order })
      .eq("id", id);

    if (error) {
      console.error("Error reordering module:", error);
      throw new Error("Failed to reorder modules");
    }
  }

  revalidatePath(`/dashboard/courses/${courseId}`);
  revalidatePath(`/dashboard/courses/${courseId}/modules`);
}
