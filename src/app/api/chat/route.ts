import { NextResponse } from "next/server";
import { createEmbedding } from "@/lib/embedder";
import { searchSimilarChunks } from "@/lib/vectorStore";
import { generateResponse } from "@/lib/llmClient";

// Caps what one request can spend on Gemini. Matches the chat input's maxLength.
const MAX_QUERY = 2000;

export async function POST(req: Request) {
  const { query, url } = (await req.json().catch(() => null)) ?? {};

  if (
    typeof query !== "string" ||
    typeof url !== "string" ||
    !query.trim() ||
    !url
  ) {
    return NextResponse.json(
      { error: "Query and URL are required" },
      { status: 400 }
    );
  }
  if (query.length > MAX_QUERY) {
    return NextResponse.json(
      { error: `Questions are limited to ${MAX_QUERY} characters` },
      { status: 400 }
    );
  }

  try {
    const queryEmbedding = await createEmbedding(query);
    const relevantChunks = await searchSimilarChunks(queryEmbedding, 5, url);

    if (!relevantChunks.length) {
      return NextResponse.json({
        response:
          "I don't have any information about that topic from the website. Please make sure the website content has been processed first.",
      });
    }

    const response = await generateResponse(query, relevantChunks, url);
    return NextResponse.json({ response });
  } catch (error) {
    console.error("Chat failed", url, error);
    return NextResponse.json(
      { error: "Could not answer right now. Please try again." },
      { status: 500 }
    );
  }
}
