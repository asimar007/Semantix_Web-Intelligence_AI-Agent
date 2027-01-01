import assert from "node:assert/strict";
import { test } from "node:test";

import { keepKnownImages } from "./llmClient.ts";

test("keeps images from the context and drops any other image URL", () => {
  const context = "--- Images ---\nhttps://example.com/logo.png (Logo)";
  const answer =
    "![Logo](https://example.com/logo.png) ![x](https://evil.test/?q=secret)";
  assert.equal(
    keepKnownImages(answer, context),
    "![Logo](https://example.com/logo.png) x"
  );
});
