"use client";

import { useState } from "react";
import Link from "next/link";
import { deleteModule, updateModule } from "@/lib/actions/modules";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  GripVertical,
  MoreHorizontal,
  Pencil,
  Trash2,
  Upload,
  FileText,
  Loader2,
} from "lucide-react";

interface ContentItem {
  id: string;
  title: string;
  type: string;
  processing_status: string;
  order: number;
}

interface Module {
  id: string;
  title: string;
  description: string | null;
  order: number;
  content_items: ContentItem[];
}

interface ModulesListProps {
  courseId: string;
  modules: Module[];
}

export function ModulesList({ courseId, modules }: ModulesListProps) {
  const [editingModule, setEditingModule] = useState<Module | null>(null);
  const [deletingModuleId, setDeletingModuleId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Edit form state
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");

  const handleEditOpen = (module: Module) => {
    setEditingModule(module);
    setEditTitle(module.title);
    setEditDescription(module.description || "");
  };

  const handleEditSave = async () => {
    if (!editingModule) return;
    setLoading(true);

    try {
      await updateModule({
        id: editingModule.id,
        title: editTitle,
        description: editDescription || null,
      });
      setEditingModule(null);
    } catch (error) {
      console.error("Failed to update module:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingModuleId) return;
    setLoading(true);

    try {
      await deleteModule(deletingModuleId);
      setDeletingModuleId(null);
    } catch (error) {
      console.error("Failed to delete module:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="space-y-3">
        {modules.map((module) => (
          <div
            key={module.id}
            className="flex items-start gap-3 p-4 border rounded-lg hover:bg-muted/50 transition-colors"
          >
            <button className="mt-1 cursor-grab text-muted-foreground hover:text-foreground">
              <GripVertical className="h-5 w-5" />
            </button>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="font-medium truncate">{module.title}</h3>
                <Badge variant="outline" className="shrink-0">
                  {module.content_items?.length || 0} items
                </Badge>
              </div>
              {module.description && (
                <p className="text-sm text-muted-foreground mt-1 line-clamp-1">
                  {module.description}
                </p>
              )}

              {module.content_items && module.content_items.length > 0 && (
                <div className="mt-3 space-y-1">
                  {module.content_items
                    .sort((a, b) => a.order - b.order)
                    .slice(0, 3)
                    .map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-2 text-sm text-muted-foreground"
                      >
                        <FileText className="h-3 w-3" />
                        <span className="truncate">{item.title}</span>
                        <Badge
                          variant={
                            item.processing_status === "completed"
                              ? "default"
                              : item.processing_status === "failed"
                                ? "destructive"
                                : "secondary"
                          }
                          className="text-xs"
                        >
                          {item.processing_status}
                        </Badge>
                      </div>
                    ))}
                  {module.content_items.length > 3 && (
                    <p className="text-xs text-muted-foreground">
                      +{module.content_items.length - 3} more items
                    </p>
                  )}
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Button variant="outline" size="sm" asChild>
                <Link
                  href={`/dashboard/courses/${courseId}/modules/${module.id}/upload`}
                >
                  <Upload className="h-4 w-4 mr-1" />
                  Upload
                </Link>
              </Button>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon">
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => handleEditOpen(module)}>
                    <Pencil className="mr-2 h-4 w-4" />
                    Edit
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    className="text-destructive"
                    onClick={() => setDeletingModuleId(module.id)}
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        ))}
      </div>

      {/* Edit Dialog */}
      <Dialog
        open={!!editingModule}
        onOpenChange={(open) => !open && setEditingModule(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Module</DialogTitle>
            <DialogDescription>
              Update the module title and description.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-title">Module Title *</Label>
              <Input
                id="edit-title"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                maxLength={100}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-description">Description</Label>
              <Textarea
                id="edit-description"
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                maxLength={500}
                rows={3}
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setEditingModule(null)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              onClick={handleEditSave}
              disabled={loading || !editTitle.trim()}
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Changes"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={!!deletingModuleId}
        onOpenChange={(open) => !open && setDeletingModuleId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Module</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this module? This will also delete
              all content items within the module. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={loading}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={loading}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                "Delete"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
