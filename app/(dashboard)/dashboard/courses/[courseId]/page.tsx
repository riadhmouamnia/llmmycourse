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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  BookOpen,
  Settings,
  MessageSquare,
  Users,
  Plus,
  Code,
  ArrowLeft,
  ExternalLink,
  FileText,
  BarChart3,
} from "lucide-react";
import { PublishButton } from "@/components/dashboard/publish-button";

interface CoursePageProps {
  params: Promise<{ courseId: string }>;
}

export default async function CoursePage({ params }: CoursePageProps) {
  const { courseId } = await params;
  const supabase = await createClient();

  // Fetch course with related data
  const { data: course, error } = await supabase
    .from("courses")
    .select(
      `
      *,
      modules (
        id,
        title,
        order,
        content_items (id, title, type, processing_status)
      )
    `
    )
    .eq("id", courseId)
    .single();

  if (error || !course) {
    notFound();
  }

  // Count stats
  const modulesCount = course.modules?.length || 0;
  const contentItemsCount =
    course.modules?.reduce(
      (acc: number, m: { content_items?: unknown[] }) =>
        acc + (m.content_items?.length || 0),
      0
    ) || 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/dashboard/courses">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold tracking-tight">
                {course.title}
              </h1>
              <Badge variant={course.is_published ? "default" : "secondary"}>
                {course.is_published ? "Published" : "Draft"}
              </Badge>
            </div>
            <p className="text-muted-foreground mt-1">
              {course.description || "No description"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <PublishButton
            courseId={course.id}
            isPublished={course.is_published}
          />
          <Button variant="outline" asChild>
            <Link href={`/dashboard/courses/${course.id}/settings`}>
              <Settings className="mr-2 h-4 w-4" />
              Settings
            </Link>
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Modules</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{modulesCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Content Items</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{contentItemsCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Students</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Messages</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0</div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="content" className="space-y-4">
        <TabsList>
          <TabsTrigger value="content">Content</TabsTrigger>
          <TabsTrigger value="chat">Test Chat</TabsTrigger>
          <TabsTrigger value="embed">Embed</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="content" className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold">Course Content</h2>
              <p className="text-sm text-muted-foreground">
                Manage modules and upload content for your AI tutor
              </p>
            </div>
            <Button asChild>
              <Link href={`/dashboard/courses/${course.id}/modules`}>
                <Plus className="mr-2 h-4 w-4" />
                Manage Modules
              </Link>
            </Button>
          </div>

          {modulesCount === 0 ? (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-12">
                <BookOpen className="h-12 w-12 text-muted-foreground/50" />
                <h3 className="mt-4 text-lg font-semibold">No modules yet</h3>
                <p className="mt-2 text-center text-sm text-muted-foreground">
                  Create modules to organize your course content
                </p>
                <Button asChild className="mt-4">
                  <Link href={`/dashboard/courses/${course.id}/modules`}>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Module
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {course.modules
                .sort(
                  (a: { order: number }, b: { order: number }) =>
                    a.order - b.order
                )
                .map(
                  (module: {
                    id: string;
                    title: string;
                    content_items?: {
                      id: string;
                      title: string;
                      type: string;
                      processing_status: string;
                    }[];
                  }) => (
                    <Card key={module.id}>
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-base">
                            {module.title}
                          </CardTitle>
                          <Badge variant="outline">
                            {module.content_items?.length || 0} items
                          </Badge>
                        </div>
                      </CardHeader>
                      {module.content_items &&
                        module.content_items.length > 0 && (
                          <CardContent className="pt-0">
                            <div className="space-y-2">
                              {module.content_items.map((item) => (
                                <div
                                  key={item.id}
                                  className="flex items-center justify-between text-sm"
                                >
                                  <div className="flex items-center gap-2">
                                    <FileText className="h-4 w-4 text-muted-foreground" />
                                    <span>{item.title}</span>
                                  </div>
                                  <Badge
                                    variant={
                                      item.processing_status === "completed"
                                        ? "default"
                                        : item.processing_status === "failed"
                                          ? "destructive"
                                          : "secondary"
                                    }
                                  >
                                    {item.processing_status}
                                  </Badge>
                                </div>
                              ))}
                            </div>
                          </CardContent>
                        )}
                    </Card>
                  )
                )}
            </div>
          )}
        </TabsContent>

        <TabsContent value="chat" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Test Your AI Tutor</CardTitle>
              <CardDescription>
                Try out the AI tutor with your course content before publishing
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild>
                <Link href={`/dashboard/courses/${course.id}/chat`}>
                  <MessageSquare className="mr-2 h-4 w-4" />
                  Open Chat Playground
                </Link>
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="embed" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Embed Widget</CardTitle>
              <CardDescription>
                Add this code snippet to your website to embed the AI tutor
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-lg bg-muted p-4 font-mono text-sm">
                <pre className="overflow-x-auto">
                  {`<script src="${process.env.NEXT_PUBLIC_APP_URL || "https://llmmycourse.com"}/widget.js"></script>
<script>
  LLMMyCourse.init({
    courseId: '${course.id}',
    apiKey: 'YOUR_API_KEY'
  });
</script>`}
                </pre>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" asChild>
                  <Link href={`/dashboard/courses/${course.id}/settings`}>
                    <Code className="mr-2 h-4 w-4" />
                    Get API Key
                  </Link>
                </Button>
                <Button variant="outline" disabled>
                  <ExternalLink className="mr-2 h-4 w-4" />
                  Preview Widget
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Analytics</CardTitle>
              <CardDescription>
                Track student engagement and common questions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <BarChart3 className="h-12 w-12 text-muted-foreground/50" />
                <p className="mt-4 text-sm text-muted-foreground">
                  Analytics will be available once students start using your AI
                  tutor.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
