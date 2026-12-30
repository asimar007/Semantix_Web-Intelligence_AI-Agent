import { NextResponse } from "next/server";
import { chunkText, createEmbeddings } from "@/lib/embedder";
import { storeChunks } from "@/lib/vectorStore";

export const maxDuration = 300;

export async function POST(req: Request) {
  const { content, url } = await req.json();

  if (!content || !url) {
    return NextResponse.json(
      { error: "Content and URL are required" },
      { status: 400 }
    );
  }

  const chunks = chunkText(content);
  if (!chunks.length) {
    return NextResponse.json(
      { error: "No content chunks could be created" },
      { status: 400 }
    );
  }

  const embeddings = await createEmbeddings(chunks);
  const storeResult = await storeChunks(chunks, embeddings, url);

  return NextResponse.json({
    success: true,
    message: "Content successfully processed and stored",
    chunksCreated: chunks.length,
    url,
    storeResult,
  });
}
