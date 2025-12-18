import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ArrowLeft } from "lucide-react";
import { ChatInterface } from "@/components/chat/chat-interface";
import { ChatModuleSelector } from "./module-selector";

interface ChatPageProps {
  params: Promise<{ courseId: string }>;
  searchParams: Promise<{ moduleId?: string }>;
}

export default async function ChatPage({ params, searchParams }: ChatPageProps) {
  const { courseId } = await params;
  const { moduleId } = await searchParams;
  const supabase = await createClient();

  // Fetch course with modules
  const { data: course, error } = await supabase
    .from("courses")
    .select(
      `
      id,
      title,
      modules (
        id,
        title,
        "order"
      )
    `
    )
    .eq("id", courseId)
    .single();

  if (error || !course) {
    notFound();
  }

  // Sort modules by order
  const sortedModules = (course.modules || []).sort(
    (a: { order: number }, b: { order: number }) => a.order - b.order
  );

  // Get selected module title if moduleId is provided
  const selectedModule = moduleId
    ? sortedModules.find((m: { id: string }) => m.id === moduleId)
    : null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href={`/dashboard/courses/${courseId}`}>
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">AI Tutor Chat</h1>
            <p className="text-muted-foreground">{course.title}</p>
          </div>
        </div>

        {sortedModules.length > 0 && (
          <ChatModuleSelector
            courseId={courseId}
            modules={sortedModules}
            selectedModuleId={moduleId}
          />
        )}
      </div>

      {/* Chat Interface */}
      <ChatInterface
        courseId={courseId}
        courseTitle={course.title}
        moduleId={moduleId}
        moduleTitle={selectedModule?.title}
      />
    </div>
  );
}
