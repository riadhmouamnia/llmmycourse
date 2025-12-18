import mammoth from "mammoth";

export interface DOCXExtractionResult {
  text: string;
  html: string;
  messages: string[];
}

export async function extractTextFromDOCX(
  buffer: Buffer
): Promise<DOCXExtractionResult> {
  try {
    // Extract raw text
    const textResult = await mammoth.extractRawText({ buffer });

    // Also extract HTML for potential formatting info
    const htmlResult = await mammoth.convertToHtml({ buffer });

    return {
      text: textResult.value,
      html: htmlResult.value,
      messages: [...textResult.messages, ...htmlResult.messages].map(
        (m) => m.message
      ),
    };
  } catch (error) {
    console.error("DOCX extraction error:", error);
    throw new Error(
      `Failed to extract text from DOCX: ${error instanceof Error ? error.message : "Unknown error"}`
    );
  }
}
