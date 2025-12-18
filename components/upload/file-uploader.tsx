"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Upload,
  FileText,
  X,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from "lucide-react";

const ALLOWED_TYPES = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "text/plain",
  "text/markdown",
];

const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB

interface FileUploaderProps {
  courseId: string;
  moduleId: string;
  onUploadComplete?: () => void;
}

interface UploadedFile {
  file: File;
  title: string;
  status: "pending" | "uploading" | "processing" | "completed" | "error";
  progress: number;
  error?: string;
  contentItemId?: string;
}

export function FileUploader({
  courseId,
  moduleId,
  onUploadComplete,
}: FileUploaderProps) {
  const router = useRouter();
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  const validateFile = (file: File): string | null => {
    if (!ALLOWED_TYPES.includes(file.type)) {
      return "Invalid file type. Allowed: PDF, DOCX, TXT, MD";
    }
    if (file.size > MAX_FILE_SIZE) {
      return "File too large. Maximum size is 50MB";
    }
    return null;
  };

  const addFiles = useCallback((newFiles: FileList | File[]) => {
    const fileArray = Array.from(newFiles);
    const validFiles: UploadedFile[] = [];

    for (const file of fileArray) {
      const error = validateFile(file);
      validFiles.push({
        file,
        title: file.name.replace(/\.[^/.]+$/, ""),
        status: error ? "error" : "pending",
        progress: 0,
        error: error || undefined,
      });
    }

    setFiles((prev) => [...prev, ...validFiles]);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      if (e.dataTransfer.files) {
        addFiles(e.dataTransfer.files);
      }
    },
    [addFiles]
  );

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files) {
        addFiles(e.target.files);
      }
    },
    [addFiles]
  );

  const updateFile = (index: number, updates: Partial<UploadedFile>) => {
    setFiles((prev) =>
      prev.map((f, i) => (i === index ? { ...f, ...updates } : f))
    );
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const uploadFile = async (index: number) => {
    const uploadedFile = files[index];
    if (uploadedFile.status !== "pending") return;

    updateFile(index, { status: "uploading", progress: 0 });

    try {
      const formData = new FormData();
      formData.append("file", uploadedFile.file);
      formData.append("courseId", courseId);
      formData.append("moduleId", moduleId);
      formData.append("title", uploadedFile.title);

      // Upload file
      const uploadResponse = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!uploadResponse.ok) {
        const error = await uploadResponse.json();
        throw new Error(error.error || "Upload failed");
      }

      const { contentItem } = await uploadResponse.json();
      updateFile(index, {
        status: "processing",
        progress: 50,
        contentItemId: contentItem.id,
      });

      // Trigger processing
      const processResponse = await fetch("/api/process", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contentItemId: contentItem.id }),
      });

      if (!processResponse.ok) {
        const error = await processResponse.json();
        throw new Error(error.error || "Processing failed");
      }

      updateFile(index, { status: "completed", progress: 100 });
    } catch (error) {
      updateFile(index, {
        status: "error",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  };

  const uploadAll = async () => {
    const pendingIndexes = files
      .map((f, i) => (f.status === "pending" ? i : -1))
      .filter((i) => i !== -1);

    for (const index of pendingIndexes) {
      await uploadFile(index);
    }

    // Refresh page data
    router.refresh();
    onUploadComplete?.();
  };

  const pendingCount = files.filter((f) => f.status === "pending").length;
  const completedCount = files.filter((f) => f.status === "completed").length;

  return (
    <div className="space-y-6">
      {/* Drop Zone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`
          border-2 border-dashed rounded-lg p-8 text-center transition-colors
          ${isDragging ? "border-primary bg-primary/5" : "border-muted-foreground/25"}
        `}
      >
        <Upload className="mx-auto h-12 w-12 text-muted-foreground" />
        <h3 className="mt-4 text-lg font-semibold">Drop files here</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          or click to browse. Supports PDF, DOCX, TXT, MD (max 50MB)
        </p>
        <Input
          type="file"
          accept=".pdf,.docx,.txt,.md,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain,text/markdown"
          multiple
          onChange={handleFileSelect}
          className="hidden"
          id="file-upload"
        />
        <Button asChild variant="outline" className="mt-4">
          <label htmlFor="file-upload" className="cursor-pointer">
            Select Files
          </label>
        </Button>
      </div>

      {/* File List */}
      {files.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Files to Upload</CardTitle>
            <CardDescription>
              {completedCount} of {files.length} files processed
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {files.map((file, index) => (
              <div
                key={`${file.file.name}-${index}`}
                className="flex items-start gap-4 p-4 border rounded-lg"
              >
                <FileText className="h-8 w-8 text-muted-foreground shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    {file.status === "pending" ? (
                      <Input
                        value={file.title}
                        onChange={(e) =>
                          updateFile(index, { title: e.target.value })
                        }
                        className="h-8"
                        placeholder="Content title"
                      />
                    ) : (
                      <span className="font-medium truncate">{file.title}</span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                    <span>{file.file.name}</span>
                    <span>•</span>
                    <span>
                      {(file.file.size / 1024 / 1024).toFixed(2)} MB
                    </span>
                  </div>
                  {(file.status === "uploading" ||
                    file.status === "processing") && (
                    <div className="mt-2">
                      <Progress value={file.progress} className="h-2" />
                      <p className="text-xs text-muted-foreground mt-1">
                        {file.status === "uploading"
                          ? "Uploading..."
                          : "Processing & generating embeddings..."}
                      </p>
                    </div>
                  )}
                  {file.status === "error" && (
                    <p className="text-sm text-destructive mt-1">{file.error}</p>
                  )}
                </div>
                <div className="shrink-0">
                  {file.status === "pending" && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeFile(index)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                  {file.status === "uploading" && (
                    <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                  )}
                  {file.status === "processing" && (
                    <Loader2 className="h-5 w-5 animate-spin text-primary" />
                  )}
                  {file.status === "completed" && (
                    <CheckCircle2 className="h-5 w-5 text-green-500" />
                  )}
                  {file.status === "error" && (
                    <AlertCircle className="h-5 w-5 text-destructive" />
                  )}
                </div>
              </div>
            ))}

            {pendingCount > 0 && (
              <Button onClick={uploadAll} className="w-full">
                <Upload className="mr-2 h-4 w-4" />
                Upload {pendingCount} File{pendingCount > 1 ? "s" : ""}
              </Button>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
