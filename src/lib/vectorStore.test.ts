import assert from "node:assert/strict";
import { test } from "node:test";
import { Errors } from "@pinecone-database/pinecone";

import {
  replaceNamespaceChunks,
  storeChunks,
  type ChunkNamespace,
} from "./vectorStore.ts";

test("missing PINECONE_API_KEY fails on use, not on import", async () => {
  const previous = process.env.PINECONE_API_KEY;
  delete process.env.PINECONE_API_KEY;
  try {
    await assert.rejects(
      storeChunks(["hello"], [[0.1]], "https://example.com/"),
      /Pinecone API key not configured/
    );
  } finally {
    if (previous !== undefined) process.env.PINECONE_API_KEY = previous;
  }
});

test("replaceNamespaceChunks upserts before deleting stale IDs", async () => {
  const calls: string[] = [];
  let deletedIds: string[] = [];
  const ns: ChunkNamespace = {
    upsert: async () => {
      calls.push("upsert");
    },
    deleteMany: async (opts) => {
      calls.push("deleteMany");
      deletedIds = opts.ids ?? [];
    },
    query: async () => ({ matches: [], namespace: "" }),
  };

  await replaceNamespaceChunks(
    ns,
    ["chunk-0", "chunk-1"],
    [[1], [2]],
    "https://example.com/"
  );

  assert.deepEqual(calls, ["upsert", "deleteMany"]);
  assert.equal(deletedIds[0], "2");
  assert.equal(deletedIds.at(-1), "49");
  assert.equal(deletedIds.length, 48);
});

test("replaceNamespaceChunks ignores 404 on stale delete and rethrows other errors", async () => {
  const notFoundNs: ChunkNamespace = {
    upsert: async () => {},
    deleteMany: async () => {
      throw new Errors.PineconeNotFoundError({
        status: 404,
        message: "not found",
      });
    },
    query: async () => ({ matches: [], namespace: "" }),
  };
  await replaceNamespaceChunks(
    notFoundNs,
    ["chunk-0"],
    [[1]],
    "https://example.com/"
  );

  const authFailNs: ChunkNamespace = {
    upsert: async () => {},
    deleteMany: async () => {
      throw new Error("boom");
    },
    query: async () => ({ matches: [], namespace: "" }),
  };
  await assert.rejects(
    replaceNamespaceChunks(authFailNs, ["chunk-0"], [[1]], "https://example.com/"),
    /boom/
  );
});

test("replaceNamespaceChunks preserves existing data if upsert fails", async () => {
  let deleted = false;
  const failingNs: ChunkNamespace = {
    upsert: async () => {
      throw new Error("upsert failed");
    },
    deleteMany: async () => {
      deleted = true;
    },
    query: async () => ({ matches: [], namespace: "" }),
  };

  await assert.rejects(
    replaceNamespaceChunks(failingNs, ["chunk-0"], [[1]], "https://example.com/"),
    /upsert failed/
  );
  assert.equal(deleted, false);
});
