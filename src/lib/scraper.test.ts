import assert from "node:assert/strict";
import { test } from "node:test";

import { assertPublicUrl, htmlToText } from "./scraper.ts";

const page = `<html><body>
  <main>
    <p>First paragraph of the page.</p>
    <p>Second paragraph of the page.</p>
  </main>
  <a href="/docs/">Docs</a>
  <a href="https://other.example/x#top">Other</a>
  <a href="javascript:void(0)">Menu</a>
  <a href="tel:+15550100">Call</a>
  <a href="//">Broken</a>
  <a href="mailto:hi@example.com">Mail</a>
  <img src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" alt="pixel">
  <img src="/logo.png" alt="Logo">
</body></html>`;

test("keeps line breaks so chunkText can split on them", () => {
  const text = htmlToText(page, "https://example.com/");
  assert.match(text, /First paragraph of the page\.\nSecond paragraph/);
  assert.match(text, /\n\n--- Emails ---\nhi@example\.com/);
});

test("keeps http(s) links, drops other schemes, survives unparseable hrefs", () => {
  const text = htmlToText(page, "https://example.com/");
  assert.match(text, /--- Internal Links ---\nhttps:\/\/example\.com\/docs\n/);
  assert.match(text, /--- External Links ---\nhttps:\/\/other\.example\/x\n/);
  assert.match(text, /https:\/\/example\.com\/logo\.png \(Logo\)/);
  for (const junk of ["javascript:", "tel:", "data:", "pixel"]) {
    assert.ok(!text.includes(junk), `output contains ${junk}`);
  }
});

test("rejects private, loopback and non-http addresses", async () => {
  for (const url of [
    "http://127.0.0.1/",
    "http://localhost:5432/",
    "http://10.0.0.5/",
    "http://192.168.1.1/admin",
    "http://169.254.169.254/latest/meta-data",
    "http://[::1]/",
    "http://[::ffff:10.0.0.1]/",
    "http://0x7f.1/",
    "file:///etc/passwd",
  ]) {
    await assert.rejects(assertPublicUrl(new URL(url)), url);
  }
});

test("allows a public address", async () => {
  // An IP literal needs no DNS, so this runs offline.
  await assertPublicUrl(new URL("https://93.184.215.14/"));
});
