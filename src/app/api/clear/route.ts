import { NextResponse } from "next/server";
import { deleteEmbeddings } from "@/lib/vector";

export async function POST(request: Request) {
  try {
    const { url } = await request.json().catch(() => ({ url: undefined }));
    await deleteEmbeddings(url);
    return NextResponse.json({ message: "Embeddings cleared", url: url ?? "all" });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to clear embeddings" },
      { status: 500 }
    );
  }
}

