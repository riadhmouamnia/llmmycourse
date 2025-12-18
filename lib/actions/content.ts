"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { processContentItem } from "@/lib/processing";

export async function deleteContentItem(contentItemId: string) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Unauthorized");
  }

  // Get content item with module and course info
  const { data: contentItem, error: fetchError } = await supabase
    .from("content_items")
    .select(
      `
      id,
      storage_path,
      modules!inner (
        id,
        course_id,
        courses!inner (
          user_id
        )
      )
    `
    )
    .eq("id", contentItemId)
    .single();

  if (fetchError || !contentItem) {
    throw new Error("Content item not found");
  }

  // Type assertion for nested Supabase query result
  const moduleData = contentItem.modules as unknown as {
    id: string;
    course_id: string;
    courses: { user_id: string };
  };

  // Verify ownership
  if (moduleData?.courses?.user_id !== user.id) {
    throw new Error("Unauthorized");
  }

  // Delete from storage if path exists
  if (contentItem.storage_path) {
    await supabase.storage
      .from("course-content")
      .remove([contentItem.storage_path]);
  }

  // Delete content item (cascade will delete chunks)
  const { error: deleteError } = await supabase
    .from("content_items")
    .delete()
    .eq("id", contentItemId);

  if (deleteError) {
    console.error("Delete content item error:", deleteError);
    throw new Error("Failed to delete content item");
  }

  const courseId = moduleData?.course_id;
  if (courseId) {
    revalidatePath(`/dashboard/courses/${courseId}`);
    revalidatePath(`/dashboard/courses/${courseId}/modules`);
  }
}

export async function reprocessContentItem(contentItemId: string) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Unauthorized");
  }

  // Verify ownership
  const { data: contentItem, error: fetchError } = await supabase
    .from("content_items")
    .select(
      `
      id,
      modules!inner (
        course_id,
        courses!inner (
          user_id
        )
      )
    `
    )
    .eq("id", contentItemId)
    .single();

  if (fetchError || !contentItem) {
    throw new Error("Content item not found");
  }

  // Type assertion for nested Supabase query result
  const moduleData = contentItem.modules as unknown as {
    course_id: string;
    courses: { user_id: string };
  };

  if (moduleData?.courses?.user_id !== user.id) {
    throw new Error("Unauthorized");
  }

  // Delete existing chunks
  await supabase
    .from("content_chunks")
    .delete()
    .eq("content_item_id", contentItemId);

  // Reset status
  await supabase
    .from("content_items")
    .update({
      processing_status: "pending",
      processing_error: null,
    })
    .eq("id", contentItemId);

  // Process the content item
  const result = await processContentItem(contentItemId);

  const courseId = moduleData?.course_id;
  if (courseId) {
    revalidatePath(`/dashboard/courses/${courseId}`);
    revalidatePath(`/dashboard/courses/${courseId}/modules`);
  }

  return result;
}

export async function updateContentItemTitle(
  contentItemId: string,
  title: string
) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Unauthorized");
  }

  // Verify ownership through content_item -> module -> course relationship
  const { data: contentItem } = await supabase
    .from("content_items")
    .select(
      `
      id,
      modules!inner (
        course_id,
        courses!inner (
          user_id
        )
      )
    `
    )
    .eq("id", contentItemId)
    .single();

  if (!contentItem) {
    throw new Error("Content item not found");
  }

  const moduleData = contentItem.modules as unknown as {
    course_id: string;
    courses: { user_id: string };
  };

  if (moduleData?.courses?.user_id !== user.id) {
    throw new Error("Unauthorized: You do not own this content");
  }

  const { error } = await supabase
    .from("content_items")
    .update({ title })
    .eq("id", contentItemId);

  if (error) {
    console.error("Update content item error:", error);
    throw new Error("Failed to update content item");
  }

  // Revalidate paths
  const courseId = moduleData?.course_id;
  if (courseId) {
    revalidatePath(`/dashboard/courses/${courseId}`);
    revalidatePath(`/dashboard/courses/${courseId}/modules`);
  }
}

export async function getContentItemStatus(contentItemId: string) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Unauthorized");
  }

  // Get status and verify ownership
  const { data, error } = await supabase
    .from("content_items")
    .select(
      `
      id,
      processing_status,
      processing_error,
      modules!inner (
        courses!inner (
          user_id
        )
      )
    `
    )
    .eq("id", contentItemId)
    .single();

  if (error || !data) {
    throw new Error("Content item not found");
  }

  const moduleData = data.modules as unknown as {
    courses: { user_id: string };
  };

  if (moduleData?.courses?.user_id !== user.id) {
    throw new Error("Unauthorized: You do not own this content");
  }

  return {
    id: data.id,
    processing_status: data.processing_status,
    processing_error: data.processing_error,
  };
}
