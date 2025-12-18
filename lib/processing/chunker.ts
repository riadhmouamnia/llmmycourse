export interface ChunkOptions {
  chunkSize?: number; // Target chunk size in characters
  chunkOverlap?: number; // Overlap between chunks
  minChunkSize?: number; // Minimum chunk size
}

export interface TextChunk {
  text: string;
  index: number;
  startOffset: number;
  endOffset: number;
  tokenEstimate: number;
}

const DEFAULT_CHUNK_SIZE = 1000;
const DEFAULT_CHUNK_OVERLAP = 200;
const DEFAULT_MIN_CHUNK_SIZE = 100;

// Rough token estimation (1 token ≈ 4 characters for English)
function estimateTokens(text: string): number {
  return Math.ceil(text.length / 4);
}

// Find a good break point (end of sentence, paragraph, or word)
function findBreakPoint(
  text: string,
  targetPosition: number,
  searchRange: number = 100
): number {
  const start = Math.max(0, targetPosition - searchRange);
  const end = Math.min(text.length, targetPosition + searchRange);
  const searchText = text.slice(start, end);

  // Priority 1: End of paragraph (double newline)
  const paragraphBreak = searchText.lastIndexOf("\n\n");
  if (paragraphBreak !== -1) {
    return start + paragraphBreak + 2;
  }

  // Priority 2: End of sentence
  const sentenceEndings = [". ", "! ", "? ", ".\n", "!\n", "?\n"];
  let bestBreak = -1;
  for (const ending of sentenceEndings) {
    const pos = searchText.lastIndexOf(ending);
    if (pos !== -1 && pos > bestBreak) {
      bestBreak = pos;
    }
  }
  if (bestBreak !== -1) {
    return start + bestBreak + 2;
  }

  // Priority 3: Single newline
  const newlineBreak = searchText.lastIndexOf("\n");
  if (newlineBreak !== -1) {
    return start + newlineBreak + 1;
  }

  // Priority 4: Space (word boundary)
  const spaceBreak = searchText.lastIndexOf(" ");
  if (spaceBreak !== -1) {
    return start + spaceBreak + 1;
  }

  // Fallback: exact position
  return targetPosition;
}

export function chunkText(text: string, options: ChunkOptions = {}): TextChunk[] {
  const chunkSize = options.chunkSize ?? DEFAULT_CHUNK_SIZE;
  const chunkOverlap = options.chunkOverlap ?? DEFAULT_CHUNK_OVERLAP;
  const minChunkSize = options.minChunkSize ?? DEFAULT_MIN_CHUNK_SIZE;

  // Clean and normalize text
  const cleanedText = text
    .replace(/\r\n/g, "\n") // Normalize line endings
    .replace(/\t/g, "  ") // Replace tabs with spaces
    .replace(/\n{3,}/g, "\n\n") // Collapse multiple newlines
    .trim();

  if (cleanedText.length === 0) {
    return [];
  }

  // If text is smaller than chunk size, return as single chunk
  if (cleanedText.length <= chunkSize) {
    return [
      {
        text: cleanedText,
        index: 0,
        startOffset: 0,
        endOffset: cleanedText.length,
        tokenEstimate: estimateTokens(cleanedText),
      },
    ];
  }

  const chunks: TextChunk[] = [];
  let currentPosition = 0;
  let chunkIndex = 0;

  while (currentPosition < cleanedText.length) {
    // Calculate target end position
    let endPosition = currentPosition + chunkSize;

    // If we're near the end, include everything
    if (endPosition >= cleanedText.length) {
      endPosition = cleanedText.length;
    } else {
      // Find a good break point
      endPosition = findBreakPoint(cleanedText, endPosition);
    }

    // Extract chunk text
    const chunkText = cleanedText.slice(currentPosition, endPosition).trim();

    // Only add if chunk meets minimum size (unless it's the last chunk)
    if (
      chunkText.length >= minChunkSize ||
      currentPosition + chunkSize >= cleanedText.length
    ) {
      chunks.push({
        text: chunkText,
        index: chunkIndex,
        startOffset: currentPosition,
        endOffset: endPosition,
        tokenEstimate: estimateTokens(chunkText),
      });
      chunkIndex++;
    }

    // Move position forward, accounting for overlap
    currentPosition = endPosition - chunkOverlap;

    // Ensure we make progress
    if (currentPosition <= chunks[chunks.length - 1]?.startOffset) {
      currentPosition = endPosition;
    }
  }

  return chunks;
}

// Chunk text with metadata preservation
export function chunkTextWithMetadata(
  text: string,
  metadata: {
    moduleTitle?: string;
    itemTitle?: string;
    [key: string]: unknown;
  },
  options: ChunkOptions = {}
): Array<TextChunk & { metadata: typeof metadata }> {
  const chunks = chunkText(text, options);

  return chunks.map((chunk) => ({
    ...chunk,
    metadata: {
      ...metadata,
      chunkIndex: chunk.index,
    },
  }));
}
