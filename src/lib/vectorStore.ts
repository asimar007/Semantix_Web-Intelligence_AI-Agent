import { createHash } from "node:crypto";
import { Pinecone, type Index } from "@pinecone-database/pinecone";

const pinecone = new Pinecone({
  apiKey: process.env.PINECONE_API_KEY!,
});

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

// Store text chunks and their embeddings, replacing whatever this URL had before
export async function storeChunks(
  chunks: string[],
  embeddings: number[][],
  url: string
) {
  const ns = await init(url);

  // A URL scraped for the first time has no namespace yet; 404 is expected.
  await ns.deleteAll().catch(() => {});

  // chunkText caps a site at 50 chunks, so one upsert call is enough.
  await ns.upsert({
    records: chunks.map((text, i) => ({
      id: String(i),
      values: embeddings[i],
      metadata: { url, text },
    })),
  });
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

  // includeMetadata: true, so every match carries the text stored above.
  return (matches ?? []).map(({ metadata }) => metadata!.text);
}
