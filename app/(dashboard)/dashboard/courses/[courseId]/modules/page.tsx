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
import { ArrowLeft, Plus } from "lucide-react";
import { ModulesList } from "@/components/dashboard/modules-list";
import { AddModuleDialog } from "@/components/dashboard/add-module-dialog";

interface ModulesPageProps {
  params: Promise<{ courseId: string }>;
}

export default async function ModulesPage({ params }: ModulesPageProps) {
  const { courseId } = await params;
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
        description,
        order,
        content_items (id, title, type, processing_status, order)
      )
    `
    )
    .eq("id", courseId)
    .single();

  if (error || !course) {
    notFound();
  }

  // Sort modules by order
  const sortedModules = course.modules?.sort(
    (a: { order: number }, b: { order: number }) => a.order - b.order
  ) || [];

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
            <h1 className="text-3xl font-bold tracking-tight">Modules</h1>
            <p className="text-muted-foreground">{course.title}</p>
          </div>
        </div>
        <AddModuleDialog courseId={courseId}>
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Add Module
          </Button>
        </AddModuleDialog>
      </div>

      {/* Content */}
      {sortedModules.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <div className="rounded-full bg-muted p-4">
              <Plus className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="mt-4 text-lg font-semibold">No modules yet</h3>
            <p className="mt-2 text-center text-sm text-muted-foreground max-w-sm">
              Modules help organize your course content into logical sections.
              Create your first module to start adding content.
            </p>
            <AddModuleDialog courseId={courseId}>
              <Button className="mt-6">
                <Plus className="mr-2 h-4 w-4" />
                Create First Module
              </Button>
            </AddModuleDialog>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Course Modules</CardTitle>
            <CardDescription>
              Drag and drop to reorder modules. Click on a module to manage its content.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ModulesList courseId={courseId} modules={sortedModules} />
          </CardContent>
        </Card>
      )}
    </div>
  );
}
