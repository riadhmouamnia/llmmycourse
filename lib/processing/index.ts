import { createClient } from "@/lib/supabase/server";
import { downloadFile } from "@/lib/storage/supabase-storage";
import { extractTextFromPDF } from "./pdf-processor";
import { extractTextFromDOCX } from "./docx-processor";
import { extractTextFromTXT, extractTextFromMarkdown } from "./text-processor";
import { chunkText } from "./chunker";
import { generateEmbeddings, formatEmbeddingForDB } from "@/lib/ai/embeddings";

export interface ProcessingResult {
  success: boolean;
  chunksCreated: number;
  error?: string;
}

export async function processContentItem(
  contentItemId: string
): Promise<ProcessingResult> {
  const supabase = await createClient();

  try {
    // Get content item with module info
    const { data: contentItem, error: fetchError } = await supabase
      .from("content_items")
      .select(
        `
        *,
        module:modules (
          id,
          title,
          course_id
        )
      `
      )
      .eq("id", contentItemId)
      .single();

    if (fetchError || !contentItem) {
      throw new Error("Content item not found");
    }

    // Update status to processing
    await supabase
      .from("content_items")
      .update({ processing_status: "processing" })
      .eq("id", contentItemId);

    // Download file from storage
    if (!contentItem.storage_path) {
      throw new Error("No storage path for content item");
    }

    const fileBlob = await downloadFile(contentItem.storage_path);
    const buffer = Buffer.from(await fileBlob.arrayBuffer());

    // Extract text based on file type
    let extractedText: string;
    let metadata: Record<string, unknown> = {};

    switch (contentItem.type) {
      case "pdf": {
        const result = await extractTextFromPDF(buffer);
        extractedText = result.text;
        metadata = {
          pageCount: result.pageCount,
          ...result.metadata,
        };
        break;
      }
      case "docx": {
        const result = await extractTextFromDOCX(buffer);
        extractedText = result.text;
        metadata = {
          hasWarnings: result.messages.length > 0,
        };
        break;
      }
      case "txt": {
        const result = await extractTextFromTXT(buffer);
        extractedText = result.text;
        metadata = {
          lineCount: result.lineCount,
          wordCount: result.wordCount,
        };
        break;
      }
      case "md": {
        const result = await extractTextFromMarkdown(buffer);
        extractedText = result.text;
        metadata = {
          lineCount: result.lineCount,
          wordCount: result.wordCount,
        };
        break;
      }
      default:
        throw new Error(`Unsupported file type: ${contentItem.type}`);
    }

    // Update content item with extracted metadata
    await supabase
      .from("content_items")
      .update({ metadata })
      .eq("id", contentItemId);

    // Check if there's any text to process
    if (!extractedText || extractedText.trim().length === 0) {
      await supabase
        .from("content_items")
        .update({
          processing_status: "completed",
          processing_error: "No text content found in file",
        })
        .eq("id", contentItemId);

      return {
        success: true,
        chunksCreated: 0,
      };
    }

    // Chunk the text
    const chunks = chunkText(extractedText, {
      chunkSize: 1000,
      chunkOverlap: 200,
    });

    if (chunks.length === 0) {
      await supabase
        .from("content_items")
        .update({
          processing_status: "completed",
        })
        .eq("id", contentItemId);

      return {
        success: true,
        chunksCreated: 0,
      };
    }

    // Generate embeddings for all chunks
    const chunkTexts = chunks.map((c) => c.text);
    const embeddings = await generateEmbeddings(chunkTexts);

    // Prepare chunk records for database
    const chunkRecords = chunks.map((chunk, index) => ({
      content_item_id: contentItemId,
      course_id: contentItem.module.course_id,
      chunk_index: chunk.index,
      content: chunk.text,
      embedding: formatEmbeddingForDB(embeddings[index].embedding),
      token_count: embeddings[index].tokenCount,
      metadata: {
        moduleTitle: contentItem.module.title,
        itemTitle: contentItem.title,
        startOffset: chunk.startOffset,
        endOffset: chunk.endOffset,
      },
    }));

    // Insert chunks in batches
    const BATCH_SIZE = 50;
    for (let i = 0; i < chunkRecords.length; i += BATCH_SIZE) {
      const batch = chunkRecords.slice(i, i + BATCH_SIZE);
      const { error: insertError } = await supabase
        .from("content_chunks")
        .insert(batch);

      if (insertError) {
        console.error("Chunk insert error:", insertError);
        throw new Error(`Failed to insert chunks: ${insertError.message}`);
      }
    }

    // Update content item status to completed
    await supabase
      .from("content_items")
      .update({
        processing_status: "completed",
        processing_error: null,
      })
      .eq("id", contentItemId);

    return {
      success: true,
      chunksCreated: chunks.length,
    };
  } catch (error) {
    console.error("Content processing error:", error);

    // Update status to failed
    await supabase
      .from("content_items")
      .update({
        processing_status: "failed",
        processing_error:
          error instanceof Error ? error.message : "Unknown error",
      })
      .eq("id", contentItemId);

    return {
      success: false,
      chunksCreated: 0,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}
