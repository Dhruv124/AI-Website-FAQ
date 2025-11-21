import { NextResponse } from "next/server";
import { splitIntoChunks } from "@/lib/chunk";
import { generateEmbedding } from "@/lib/embedder";
import { upsertEmbeddings } from "@/lib/vector";

const MAX_CHUNKS = 40;

export async function POST(request: Request) {
  try {
    const { url, text } = await request.json();

    if (!url || !text) {
      return NextResponse.json(
        { error: "Both url and text are required" },
        { status: 400 }
      );
    }

    const chunks = splitIntoChunks(text).slice(0, MAX_CHUNKS);

    if (chunks.length === 0) {
      return NextResponse.json(
        { error: "No chunks generated from provided text" },
        { status: 400 }
      );
    }

    const payload = [];
    for (const chunk of chunks) {
      const embedding = await generateEmbedding(chunk);
      payload.push({ content: chunk, embedding });
    }

    const { inserted } = await upsertEmbeddings(url, payload);

    return NextResponse.json({ message: "Embeddings stored", chunks: inserted });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to embed content" },
      { status: 500 }
    );
  }
}

