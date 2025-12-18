"use client";

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Badge } from "@/components/ui/badge";
import { FileText } from "lucide-react";
import type { CitationInfo } from "@/hooks/use-chat";

interface CitationBadgeProps {
  index: number;
  citation: CitationInfo;
}

export function CitationBadge({ index, citation }: CitationBadgeProps) {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Badge
            variant="secondary"
            className="cursor-pointer text-xs gap-1 hover:bg-secondary/80"
          >
            <FileText className="h-3 w-3" />
            <span>[{index}]</span>
          </Badge>
        </TooltipTrigger>
        <TooltipContent side="top" className="max-w-xs">
          <div className="space-y-1">
            <p className="font-medium text-sm">{citation.sourceTitle}</p>
            {citation.pageNumber && (
              <p className="text-xs text-muted-foreground">
                Page {citation.pageNumber}
              </p>
            )}
            {citation.section && (
              <p className="text-xs text-muted-foreground">{citation.section}</p>
            )}
            <p className="text-xs text-muted-foreground">
              Relevance: {Math.round(citation.similarity * 100)}%
            </p>
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
