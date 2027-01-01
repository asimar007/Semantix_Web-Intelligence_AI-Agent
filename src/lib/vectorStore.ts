import { createHash } from "node:crypto";
import { Errors, Pinecone, type Index } from "@pinecone-database/pinecone";
import { MAX_CHUNKS } from "./embedder.ts";

let pineconeClient: Pinecone | undefined;
function getPinecone() {
  const apiKey = process.env.PINECONE_API_KEY;
  if (!apiKey) {
    throw new Error("Pinecone API key not configured");
  }
  return (pineconeClient ??= new Pinecone({ apiKey }));
}

const INDEX_NAME = "website-chunks-google";
const DIMENSION = 3072;

type ChunkMetadata = {
  url: string;
  text: string;
};

// One Pinecone namespace per site. Namespace names have to be short ASCII and a
// URL is neither, so key on a hash of it; the real URL stays in the metadata.
const namespaceFor = (url: string) =>
  createHash("sha256").update(url).digest("hex").slice(0, 32);

let indexPromise: Promise<Index<ChunkMetadata>> | null = null;

async function connect() {
  const pinecone = getPinecone();
  const { indexes } = await pinecone.indexes.list();

  if (!indexes?.some((index) => index.name === INDEX_NAME)) {
    await pinecone.indexes.create({
      name: INDEX_NAME,
      // A schema of only the reserved `_values` field makes a plain vector index.
      schema: {
        fields: {
          _values: { type: "dense_vector", dimension: DIMENSION, metric: "cosine" },
        },
      },
      deployment: { deploymentType: "managed", cloud: "aws", region: "us-east-1" },
      waitUntilReady: true,
    });
  }

  return pinecone.index<ChunkMetadata>({ name: INDEX_NAME });
}

async function init(url: string) {
  indexPromise ??= connect().catch((error) => {
    indexPromise = null; // don't cache a failed connect
    throw error;
  });
  return (await indexPromise).namespace(namespaceFor(url));
}

export type ChunkNamespace = Pick<
  Index<ChunkMetadata>,
  "upsert" | "deleteMany" | "query"
>;

// Upsert first so a failed upload never wipes previously stored chunks, then
// remove only leftover IDs when a re-scrape shrinks.
export async function replaceNamespaceChunks(
  ns: ChunkNamespace,
  chunks: string[],
  embeddings: number[][],
  url: string
) {
  await ns.upsert({
    records: chunks.map((text, i) => ({
      id: String(i),
      values: embeddings[i],
      metadata: { url, text },
    })),
  });

  const staleIds = Array.from(
    { length: Math.max(0, MAX_CHUNKS - chunks.length) },
    (_, i) => String(chunks.length + i)
  );
  if (staleIds.length) {
    await ns.deleteMany({ ids: staleIds }).catch((error) => {
      if (!(error instanceof Errors.PineconeNotFoundError)) {
        throw error;
      }
    });
  }
}

// Store text chunks and their embeddings, replacing whatever this URL had before
export async function storeChunks(
  chunks: string[],
  embeddings: number[][],
  url: string
) {
  const ns = await init(url);
  await replaceNamespaceChunks(ns, chunks, embeddings, url);
}

// Text of the chunks closest to the query embedding
export async function searchSimilarChunks(
  queryEmbedding: number[],
  topK: number,
  url: string
): Promise<string[]> {
  const ns = await init(url);

  const { matches } = await ns.query({
    vector: queryEmbedding,
    topK,
    includeMetadata: true,
    includeValues: false,
  });

  return (
    matches?.flatMap(({ metadata }) => (metadata?.text ? [metadata.text] : [])) ??
    []
  );
}
