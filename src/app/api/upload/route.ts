import { NextRequest, NextResponse } from "next/server";

// Real PDF text extraction using pdf-parse
async function extractTextFromPDF(buffer: ArrayBuffer): Promise<string> {
  try {
    // Dynamic import for pdf-parse (CommonJS module)
    const pdfParse = (await import("pdf-parse")).default;
    const pdfBuffer = Buffer.from(buffer);
    const data = await pdfParse(pdfBuffer);
    return data.text || "";
  } catch (error) {
    console.error("PDF parsing error:", error);
    // If pdf-parse fails, return a placeholder
    return "";
  }
}

// Chunk text into overlapping segments for embedding
function chunkText(
  text: string,
  chunkSize: number = 500,
  overlap: number = 50
): string[] {
  const chunks: string[] = [];
  const sentences = text.split(/(?<=[.!?])\s+/);
  let currentChunk = "";

  for (const sentence of sentences) {
    if ((currentChunk + " " + sentence).length > chunkSize && currentChunk) {
      chunks.push(currentChunk.trim());
      // Keep overlap from previous chunk
      const words = currentChunk.split(" ");
      currentChunk =
        words.slice(-Math.floor(overlap / 5)).join(" ") + " " + sentence;
    } else {
      currentChunk += (currentChunk ? " " : "") + sentence;
    }
  }

  if (currentChunk.trim()) {
    chunks.push(currentChunk.trim());
  }

  return chunks;
}

// Extract metadata from text
function extractMetadata(text: string) {
  const titleMatch = text.match(/Title:\s*(.+)/);
  const abstractMatch = text.match(/Abstract:\s*([\s\S]*?)(?=\n\d+\.)/);

  // Find section headings
  const sectionMatches = text.match(/^\d+\.?\s+.+$/gm) || [];
  const sections = sectionMatches.map((s) => s.trim());

  return {
    title: titleMatch?.[1]?.trim() || "Unknown Title",
    abstract: abstractMatch?.[1]?.trim() || "",
    sections,
    wordCount: text.split(/\s+/).length,
    characterCount: text.length,
  };
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        { error: "No file uploaded" },
        { status: 400 }
      );
    }

    if (file.type !== "application/pdf") {
      return NextResponse.json(
        { error: "Only PDF files are supported" },
        { status: 400 }
      );
    }

    if (file.size > 50 * 1024 * 1024) {
      return NextResponse.json(
        { error: "File size must be under 50MB" },
        { status: 400 }
      );
    }

    // Read file buffer
    const buffer = await file.arrayBuffer();

    // Step 1: Extract text from PDF
    const extractedText = await extractTextFromPDF(buffer);

    if (!extractedText) {
      return NextResponse.json(
        { error: "Could not extract text from PDF. The file may be scanned or corrupted." },
        { status: 422 }
      );
    }

    // Step 2: Chunk the text
    const chunks = chunkText(extractedText);

    // Step 3: Extract metadata
    const metadata = extractMetadata(extractedText);

    // Step 4: Generate paper ID
    const paperId = `paper_${Date.now()}_${Math.random().toString(36).substring(7)}`;

    // In production:
    // - Store raw text and chunks in a vector database
    // - Generate embeddings using Gemini embedding model
    // - Store metadata in a relational database
    // - Check CrossRef for retraction status

    return NextResponse.json({
      success: true,
      paper: {
        id: paperId,
        filename: file.name,
        size: file.size,
        uploadedAt: new Date().toISOString(),
        metadata,
        processing: {
          totalChunks: chunks.length,
          avgChunkLength: Math.round(
            chunks.reduce((sum, c) => sum + c.length, 0) / chunks.length
          ),
          status: "completed",
        },
        chunks: chunks.map((text, index) => ({
          id: `${paperId}_chunk_${index}`,
          index,
          text: text.substring(0, 100) + "...", // Preview only
          length: text.length,
        })),
      },
    });
  } catch (error) {
    console.error("Upload API error:", error);
    return NextResponse.json(
      { error: "Failed to process upload" },
      { status: 500 }
    );
  }
}
