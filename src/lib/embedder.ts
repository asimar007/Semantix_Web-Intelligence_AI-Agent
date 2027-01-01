import { getGoogleAI } from "./googleAI.ts";

const MODEL = "gemini-embedding-001";
const MAX_TEXT = 50000;
export const MAX_CHUNKS = 50; // one embedContent batch; Gemini allows up to 100
const MIN_CHUNK = 50;
const SEPARATORS = ["\n\n", "\n", " ", ""];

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

export async function createEmbeddings(textArray: string[]): Promise<number[][]> {
  if (!Array.isArray(textArray) || textArray.length === 0) {
    throw new Error("TextArray must be a non-empty array");
  }

  try {
    // embedContent takes a batch and returns embeddings in the same order.
    const response = await getGoogleAI().models.embedContent({
      model: MODEL,
      contents: textArray,
    });

    return response.embeddings!.map((embedding) => embedding.values!);
  } catch (error) {
    throw new Error(`Failed to create embeddings: ${(error as Error).message}`);
  }
}

export async function createEmbedding(text: string): Promise<number[]> {
  if (!text?.trim()) throw new Error("Text is required for embedding");
  return (await createEmbeddings([text.trim()]))[0];
}
