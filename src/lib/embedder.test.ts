import assert from "node:assert/strict";
import { test } from "node:test";

import { chunkText } from "./embedder.ts";
import { htmlToText } from "./scraper.ts";

const size = 200;
const overlap = 40;
const text = Array.from(
  { length: 40 },
  (_, i) => `Paragraph ${i}. ${"word ".repeat(20)}`
).join("\n\n");

test("chunks stay within chunkSize", () => {
  for (const chunk of chunkText(text, size, overlap)) {
    assert.ok(chunk.length <= size, `chunk of ${chunk.length} exceeds ${size}`);
  }
});

test("each chunk after the first carries the previous chunk's tail", () => {
  const chunks = chunkText(text, size, overlap);
  assert.ok(chunks.length > 1, "expected the sample text to split");

  for (let i = 1; i < chunks.length; i++) {
    assert.equal(
      chunks[i].slice(0, overlap),
      chunks[i - 1].slice(-overlap),
      `chunk ${i} does not overlap chunk ${i - 1}`
    );
  }
});

test("text with no separators is hard-cut, not dropped", () => {
  const solid = "x".repeat(1000);
  const chunks = chunkText(solid, size, overlap);
  assert.ok(chunks.length > 1);
  for (const chunk of chunks) assert.ok(chunk.length <= size);
});

test("empty and non-string input yields no chunks", () => {
  assert.deepEqual(chunkText(""), []);
  assert.deepEqual(chunkText(null), []);
  assert.deepEqual(chunkText(42), []);
});

test("long pages still keep links, emails, and images in chunks", () => {
  const longBody = "Long paragraph content. ".repeat(1800);
  const html = `<html><body>
    <main><p>${longBody}</p></main>
    <a href="mailto:hi@example.com">Mail</a>
    <a href="/docs">Docs</a>
    <img src="/logo.png" alt="Logo">
  </body></html>`;
  const chunks = chunkText(htmlToText(html, "https://example.com/"));
  assert.ok(chunks.some((c) => c.includes("hi@example.com")));
  assert.ok(chunks.some((c) => c.includes("https://example.com/docs")));
  assert.ok(chunks.some((c) => c.includes("https://example.com/logo.png")));
});
