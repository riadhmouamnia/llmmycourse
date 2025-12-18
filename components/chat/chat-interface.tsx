"use client";

import { useRef, KeyboardEvent } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Send, Trash2, Loader2 } from "lucide-react";
import { useChat } from "@/hooks/use-chat";
import { MessageList } from "./message-list";

interface ChatInterfaceProps {
  courseId: string;
  courseTitle: string;
  moduleId?: string;
  moduleTitle?: string;
}

export function ChatInterface({
  courseId,
  courseTitle,
  moduleId,
  moduleTitle,
}: ChatInterfaceProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const {
    messages,
    input,
    setInput,
    sendMessage,
    isLoading,
    error,
    clearMessages,
  } = useChat({
    courseId,
    moduleId,
    onError: (err) => {
      console.error("Chat error:", err);
    },
  });

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleSubmit = () => {
    sendMessage();
    textareaRef.current?.focus();
  };

  return (
    <Card className="flex flex-col h-[calc(100vh-12rem)]">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 border-b">
        <div>
          <CardTitle className="text-lg">AI Tutor</CardTitle>
          <p className="text-sm text-muted-foreground">
            {moduleTitle ? `${courseTitle} - ${moduleTitle}` : courseTitle}
          </p>
        </div>
        {messages.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearMessages}
            className="text-muted-foreground"
          >
            <Trash2 className="h-4 w-4 mr-1" />
            Clear
          </Button>
        )}
      </CardHeader>

      <CardContent className="flex-1 p-0 overflow-hidden">
        <MessageList messages={messages} isLoading={isLoading} />
      </CardContent>

      <CardFooter className="p-4 border-t">
        <div className="flex w-full gap-2">
          <Textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask a question about the course..."
            className="min-h-[60px] max-h-[200px] resize-none"
            disabled={isLoading}
          />
          <Button
            onClick={handleSubmit}
            disabled={isLoading || !input.trim()}
            className="h-[60px] px-6"
          >
            {isLoading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <Send className="h-5 w-5" />
            )}
          </Button>
        </div>
        {error && (
          <p className="text-sm text-destructive mt-2 w-full">{error}</p>
        )}
      </CardFooter>
    </Card>
  );
}
