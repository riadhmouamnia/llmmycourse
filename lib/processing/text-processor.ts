export interface TextExtractionResult {
  text: string;
  lineCount: number;
  wordCount: number;
}

export async function extractTextFromTXT(
  buffer: Buffer
): Promise<TextExtractionResult> {
  const text = buffer.toString("utf-8");
  const lines = text.split("\n");
  const words = text.split(/\s+/).filter((word) => word.length > 0);

  return {
    text,
    lineCount: lines.length,
    wordCount: words.length,
  };
}

export async function extractTextFromMarkdown(
  buffer: Buffer
): Promise<TextExtractionResult> {
  const text = buffer.toString("utf-8");

  // Remove markdown formatting for cleaner text extraction
  // But keep the structure for context
  const cleanedText = text
    // Remove code blocks but keep content
    .replace(/```[\s\S]*?```/g, (match) => {
      const content = match.replace(/```\w*\n?/g, "").replace(/```/g, "");
      return content;
    })
    // Remove inline code
    .replace(/`([^`]+)`/g, "$1")
    // Remove images
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, "$1")
    // Convert links to just text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    // Remove emphasis markers but keep text
    .replace(/(\*\*|__)(.*?)\1/g, "$2")
    .replace(/(\*|_)(.*?)\1/g, "$2")
    // Remove headers markers but keep text
    .replace(/^#{1,6}\s+/gm, "")
    // Remove blockquote markers
    .replace(/^>\s+/gm, "")
    // Remove horizontal rules
    .replace(/^[-*_]{3,}\s*$/gm, "")
    // Clean up extra whitespace
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  const lines = cleanedText.split("\n");
  const words = cleanedText.split(/\s+/).filter((word) => word.length > 0);

  return {
    text: cleanedText,
    lineCount: lines.length,
    wordCount: words.length,
  };
}
