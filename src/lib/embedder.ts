import { GoogleGenAI } from "@google/genai";

const MODEL = "gemini-embedding-001";
const MAX_TEXT = 50000;
const MAX_CHUNKS = 50;
const MIN_CHUNK = 50;
const SEPARATORS = ["\n\n", "\n", " ", ""];

let client: GoogleGenAI | undefined;
const ai = () =>
  (client ??= new GoogleGenAI({ apiKey: process.env.GOOGLE_API_KEY }));

// Split on the coarsest separator that fits, falling back to finer ones.
function splitRecursive(
  text: string,
  size: number,
  separators: string[]
): string[] {
  if (text.length <= size) return [text];

  const [separator, ...rest] = separators;
  if (separator === undefined) {
    const pieces: string[] = [];
    for (let i = 0; i < text.length; i += size) {
      pieces.push(text.slice(i, i + size));
    }
    return pieces;
  }

  const out: string[] = [];
  let buffer = "";
  const flush = () => {
    if (buffer) out.push(buffer);
    buffer = "";
  };

  for (const piece of text.split(separator)) {
    if (piece.length > size) {
      flush();
      out.push(...splitRecursive(piece, size, rest));
      continue;
    }

    const joined = buffer ? buffer + separator + piece : piece;
    if (joined.length <= size) {
      buffer = joined;
    } else {
      flush();
      buffer = piece;
    }
  }

  flush();
  return out;
}

export function chunkText(text: unknown, chunkSize = 800, overlap = 100) {
  if (!text || typeof text !== "string") return [];

  const body = text.slice(0, MAX_TEXT);
  const pieces = splitRecursive(body, chunkSize - overlap, SEPARATORS);

  return pieces
    .map((piece, i) => (i === 0 ? piece : pieces[i - 1].slice(-overlap) + piece))
    .filter((chunk) => chunk.trim().length > MIN_CHUNK)
    .slice(0, MAX_CHUNKS);
}

export async function createEmbedding(text: string): Promise<number[]> {
  if (!text?.trim()) throw new Error("Text is required for embedding");
  if (!process.env.GOOGLE_API_KEY)
    throw new Error("Google API key not configured");

  try {
    const response = await ai().models.embedContent({
      model: MODEL,
      contents: text.trim(),
    });

    return response.embeddings![0].values!;
  } catch (error) {
    throw new Error(`Failed to create embedding: ${(error as Error).message}`);
  }
}

export async function createEmbeddings(textArray: string[]): Promise<number[][]> {
  if (!Array.isArray(textArray) || textArray.length === 0) {
    throw new Error("TextArray must be a non-empty array");
  }
  if (!process.env.GOOGLE_API_KEY)
    throw new Error("Google API key not configured");

  try {
    // embedContent takes a batch and returns embeddings in the same order.
    const response = await ai().models.embedContent({
      model: MODEL,
      contents: textArray.slice(0, MAX_CHUNKS),
    });

    return response.embeddings!.map((embedding) => embedding.values!);
  } catch (error) {
    throw new Error(`Failed to create embeddings: ${(error as Error).message}`);
  }
}
