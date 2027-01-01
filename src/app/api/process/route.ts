import { NextResponse } from "next/server";
import { scrapeWebsite } from "@/lib/scraper";
import { chunkText, createEmbeddings } from "@/lib/embedder";
import { storeChunks } from "@/lib/vectorStore";

export const maxDuration = 300;

// Scrape, chunk, embed and store a site in one request. The server scrapes the
// page itself, so no caller can store invented text under a real site's URL.
export async function POST(req: Request) {
  const { url } = (await req.json().catch(() => null)) ?? {};

  if (typeof url !== "string" || !url.trim()) {
    return NextResponse.json({ error: "URL is required" }, { status: 400 });
  }

  let parsed: URL;
  try {
    parsed = new URL(url.trim());
    parsed.hash = "";
  } catch {
    return NextResponse.json({ error: "Invalid URL format" }, { status: 400 });
  }

  let content: string;
  try {
    content = await scrapeWebsite(parsed.href);
  } catch (error) {
    // scrapeWebsite throws messages written for the user.
    return NextResponse.json(
      { error: (error as Error).message },
      { status: 422 }
    );
  }

  const chunks = chunkText(content);
  if (!chunks.length) {
    return NextResponse.json(
      { error: "Unable to extract meaningful content from this website" },
      { status: 422 }
    );
  }

  try {
    await storeChunks(chunks, await createEmbeddings(chunks), parsed.href);
  } catch (error) {
    console.error("Failed to embed or store", parsed.href, error);
    return NextResponse.json(
      { error: "Could not process this website right now. Please try again." },
      { status: 500 }
    );
  }

  // The client chats with this exact URL: it is the key the chunks are stored under.
  return NextResponse.json({ url: parsed.href });
}
