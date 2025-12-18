"use client";

import { useState } from "react";
import { publishCourse } from "@/lib/actions/courses";
import { Button } from "@/components/ui/button";
import { Globe, GlobeLock, Loader2 } from "lucide-react";

interface PublishButtonProps {
  courseId: string;
  isPublished: boolean;
}

export function PublishButton({ courseId, isPublished }: PublishButtonProps) {
  const [loading, setLoading] = useState(false);

  const handleToggle = async () => {
    setLoading(true);
    try {
      await publishCourse(courseId, !isPublished);
    } catch (error) {
      console.error("Failed to toggle publish:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      variant={isPublished ? "outline" : "default"}
      onClick={handleToggle}
      disabled={loading}
    >
      {loading ? (
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      ) : isPublished ? (
        <GlobeLock className="mr-2 h-4 w-4" />
      ) : (
        <Globe className="mr-2 h-4 w-4" />
      )}
      {isPublished ? "Unpublish" : "Publish"}
    </Button>
  );
}
