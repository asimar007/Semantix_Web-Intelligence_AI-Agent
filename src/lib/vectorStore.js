import { createHash } from "node:crypto";
import { Pinecone } from "@pinecone-database/pinecone";

const pinecone = new Pinecone({
  apiKey: process.env.PINECONE_API_KEY,
});

const INDEX_NAME = "website-chunks-google";
const DIMENSION = 3072;
const UPSERT_BATCH = 100;

// One Pinecone namespace per site. Namespace names have to be short ASCII and a
// URL is neither, so key on a hash of it; the real URL stays in the metadata.
const namespaceFor = (url) =>
  createHash("sha256").update(url).digest("hex").slice(0, 32);

let indexPromise = null;

async function connect() {
  const { indexes } = await pinecone.listIndexes();

  if (!indexes?.some((index) => index.name === INDEX_NAME)) {
    await pinecone.createIndex({
      name: INDEX_NAME,
      dimension: DIMENSION,
      metric: "cosine",
      spec: {
        serverless: {
          cloud: "aws",
          region: "us-east-1",
        },
      },
      waitUntilReady: true,
    });
  }

  return pinecone.index(INDEX_NAME);
}

async function init(url) {
  indexPromise ??= connect().catch((error) => {
    indexPromise = null; // don't cache a failed connect
    throw error;
  });
  return (await indexPromise).namespace(namespaceFor(url));
}

// Store text chunks and their embeddings, replacing whatever this URL had before
export async function storeChunks(chunks, embeddings, url) {
  const ns = await init(url);

  // A URL scraped for the first time has no namespace yet; 404 is expected.
  await ns.deleteAll().catch(() => {});

  const timestamp = new Date().toLocaleString();
  const vectors = chunks.slice(0, embeddings.length).map((chunk, i) => ({
    id: String(i),
    values: embeddings[i],
    metadata: {
      url,
      chunk_index: i,
      timestamp,
      chunk_length: chunk.length,
      text: chunk,
    },
  }));

  for (let i = 0; i < vectors.length; i += UPSERT_BATCH) {
    await ns.upsert(vectors.slice(i, i + UPSERT_BATCH));
  }

  return { success: true, chunks_stored: vectors.length };
}

// Search for similar chunks using query embedding
export async function searchSimilarChunks(queryEmbedding, topK, url) {
  const ns = await init(url);

  const { matches } = await ns.query({
    vector: queryEmbedding,
    topK,
    includeMetadata: true,
    includeValues: false,
  });

  return (matches ?? []).map((match) => ({
    text: match.metadata.text,
    metadata: {
      url: match.metadata.url,
      chunk_index: match.metadata.chunk_index,
      timestamp: match.metadata.timestamp,
      chunk_length: match.metadata.chunk_length,
    },
    distance: 1 - match.score,
  }));
}
