"use client";

import { useRouter } from "next/navigation";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Module {
  id: string;
  title: string;
}

interface ChatModuleSelectorProps {
  courseId: string;
  modules: Module[];
  selectedModuleId?: string;
}

export function ChatModuleSelector({
  courseId,
  modules,
  selectedModuleId,
}: ChatModuleSelectorProps) {
  const router = useRouter();

  const handleModuleChange = (moduleId: string) => {
    if (moduleId === "all") {
      router.push(`/dashboard/courses/${courseId}/chat`);
    } else {
      router.push(`/dashboard/courses/${courseId}/chat?moduleId=${moduleId}`);
    }
  };

  return (
    <Select
      value={selectedModuleId || "all"}
      onValueChange={handleModuleChange}
    >
      <SelectTrigger className="w-[200px]">
        <SelectValue placeholder="Select module" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">All Modules</SelectItem>
        {modules.map((module) => (
          <SelectItem key={module.id} value={module.id}>
            {module.title}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
