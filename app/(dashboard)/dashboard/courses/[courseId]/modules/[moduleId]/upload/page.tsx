import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, FileText } from "lucide-react";
import { FileUploader } from "@/components/upload/file-uploader";
import { ContentItemActions } from "@/components/upload/content-item-actions";

interface UploadPageProps {
  params: Promise<{ courseId: string; moduleId: string }>;
}

export default async function UploadPage({ params }: UploadPageProps) {
  const { courseId, moduleId } = await params;
  const supabase = await createClient();

  // Fetch module with existing content items
  const { data: module, error } = await supabase
    .from("modules")
    .select(
      `
      id,
      title,
      course_id,
      content_items (
        id,
        title,
        type,
        original_filename,
        size_bytes,
        processing_status,
        processing_error,
        created_at
      )
    `
    )
    .eq("id", moduleId)
    .eq("course_id", courseId)
    .single();

  if (error || !module) {
    notFound();
  }

  const sortedContentItems = module.content_items?.sort(
    (a: { created_at: string }, b: { created_at: string }) =>
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  ) || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href={`/dashboard/courses/${courseId}/modules`}>
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Upload Content</h1>
          <p className="text-muted-foreground">{module.title}</p>
        </div>
      </div>

      {/* File Uploader */}
      <FileUploader courseId={courseId} moduleId={moduleId} />

      {/* Existing Content */}
      {sortedContentItems.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Existing Content</CardTitle>
            <CardDescription>
              {sortedContentItems.length} item
              {sortedContentItems.length > 1 ? "s" : ""} in this module
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {sortedContentItems.map(
                (item: {
                  id: string;
                  title: string;
                  type: string;
                  original_filename: string;
                  size_bytes: number;
                  processing_status: string;
                  processing_error: string | null;
                }) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-4 p-4 border rounded-lg"
                  >
                    <FileText className="h-8 w-8 text-muted-foreground shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-medium truncate">
                          {item.title}
                        </span>
                        <Badge
                          variant={
                            item.processing_status === "completed"
                              ? "default"
                              : item.processing_status === "failed"
                                ? "destructive"
                                : item.processing_status === "processing"
                                  ? "secondary"
                                  : "outline"
                          }
                        >
                          {item.processing_status}
                        </Badge>
                      </div>
                      <div className="text-sm text-muted-foreground mt-1">
                        <span className="uppercase">{item.type}</span>
                        <span className="mx-2">•</span>
                        <span>
                          {(item.size_bytes / 1024 / 1024).toFixed(2)} MB
                        </span>
                      </div>
                      {item.processing_error && (
                        <p className="text-sm text-destructive mt-1">
                          {item.processing_error}
                        </p>
                      )}
                    </div>
                    <ContentItemActions
                      contentItemId={item.id}
                      processingStatus={item.processing_status}
                    />
                  </div>
                )
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
