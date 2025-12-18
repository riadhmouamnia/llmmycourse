import { createClient } from "@/lib/supabase/server";

const BUCKET_NAME = "course-content";

export interface UploadResult {
  path: string;
  publicUrl: string;
}

export async function uploadFile(
  file: File,
  courseId: string,
  moduleId: string
): Promise<UploadResult> {
  const supabase = await createClient();

  // Generate unique filename
  const timestamp = Date.now();
  const sanitizedName = file.name.replace(/[^a-zA-Z0-9.-]/g, "_");
  const path = `${courseId}/${moduleId}/${timestamp}-${sanitizedName}`;

  // Upload to Supabase Storage
  const { data, error } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(path, file, {
      contentType: file.type,
      upsert: false,
    });

  if (error) {
    console.error("Storage upload error:", error);
    throw new Error(`Failed to upload file: ${error.message}`);
  }

  // Get public URL
  const {
    data: { publicUrl },
  } = supabase.storage.from(BUCKET_NAME).getPublicUrl(data.path);

  return {
    path: data.path,
    publicUrl,
  };
}

export async function deleteFile(path: string): Promise<void> {
  const supabase = await createClient();

  const { error } = await supabase.storage.from(BUCKET_NAME).remove([path]);

  if (error) {
    console.error("Storage delete error:", error);
    throw new Error(`Failed to delete file: ${error.message}`);
  }
}

export async function getFileUrl(path: string): Promise<string> {
  const supabase = await createClient();

  const {
    data: { publicUrl },
  } = supabase.storage.from(BUCKET_NAME).getPublicUrl(path);

  return publicUrl;
}

export async function downloadFile(path: string): Promise<Blob> {
  const supabase = await createClient();

  const { data, error } = await supabase.storage
    .from(BUCKET_NAME)
    .download(path);

  if (error) {
    console.error("Storage download error:", error);
    throw new Error(`Failed to download file: ${error.message}`);
  }

  return data;
}

// Get file type from mime type
export function getFileType(
  mimeType: string
): "pdf" | "docx" | "txt" | "md" | "unknown" {
  if (mimeType === "application/pdf") return "pdf";
  if (
    mimeType ===
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  )
    return "docx";
  if (mimeType === "text/plain") return "txt";
  if (mimeType === "text/markdown") return "md";
  return "unknown";
}

// Allowed file types for upload
export const ALLOWED_MIME_TYPES = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "text/plain",
  "text/markdown",
];

export const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB
