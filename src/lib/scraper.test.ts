import assert from "node:assert/strict";
import { test } from "node:test";

import { assertPublicUrl, fetchHtml, htmlToText } from "./scraper.ts";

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
  assert.match(text, /--- Emails ---\nhi@example\.com/);
});

test("rejects empty JS-rendered shells even when nav links and images exist", () => {
  const spa = `<html><body>
    <div id="root"></div>
    <a href="/about">About</a>
    <a href="/contact">Contact</a>
    <img src="/logo.png" alt="Logo">
  </body></html>`;
  assert.equal(htmlToText(spa, "https://example.com/"), "");
});

test("ignores emails inside scripts and normalizes mailto links", () => {
  const html = `<html><body>
    <script>const leaked = "script@example.com";</script>
    <main><p>This page has enough readable content to pass the main text minimum length check.</p></main>
    <a href="mailto:hi@example.com?subject=Help">Help</a>
    <a href="MAILTO:upper@example.com">Upper</a>
  </body></html>`;
  const text = htmlToText(html, "https://example.com/");
  assert.ok(!text.includes("script@example.com"));
  assert.ok(!text.includes("?subject="));
  assert.match(text, /hi@example\.com/);
  assert.match(text, /upper@example\.com/);
});

test("fetchHtml rejects bad redirects, too many redirects, non-HTML, and HTTP errors, cancelling bodies", async () => {
  const originalFetch = globalThis.fetch;
  const mockPublic = new URL("https://93.184.215.14/");

  const makeResponse = (status: number, headers: Record<string, string>, body = "x") => {
    let cancelled = false;
    const stream = new ReadableStream({
      start(controller) {
        controller.enqueue(new TextEncoder().encode(body));
      },
      cancel() {
        cancelled = true;
      },
    });
    return {
      res: new Response(stream, { status, headers }),
      wasCancelled: () => cancelled,
    };
  };

  try {
    // Malformed Location header
    const badLoc = makeResponse(302, { location: "http://[::invalid" });
    globalThis.fetch = async () => badLoc.res;
    await assert.rejects(fetchHtml(mockPublic), /invalid redirect address/i);
    assert.equal(badLoc.wasCancelled(), true);

    // Too many redirects
    const cancelledFlags: Array<() => boolean> = [];
    globalThis.fetch = async () => {
      const m = makeResponse(302, { location: "https://93.184.215.14/next" });
      cancelledFlags.push(m.wasCancelled);
      return m.res;
    };
    await assert.rejects(fetchHtml(mockPublic), /redirected too many times/i);
    assert.equal(cancelledFlags.every((fn) => fn()), true);

    // Non-2xx status
    const errRes = makeResponse(404, { "content-type": "text/html" });
    globalThis.fetch = async () => errRes.res;
    await assert.rejects(fetchHtml(mockPublic), /404/);
    assert.equal(errRes.wasCancelled(), true);

    // Non-HTML content type
    const jsonRes = makeResponse(200, { "content-type": "application/json" }, "{}");
    globalThis.fetch = async () => jsonRes.res;
    await assert.rejects(fetchHtml(mockPublic), /not a web page/i);
    assert.equal(jsonRes.wasCancelled(), true);
  } finally {
    globalThis.fetch = originalFetch;
  }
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

test("unwraps Next.js optimized image URLs to the real file", () => {
  const html = `<html><body>
    <main><p>This page has enough readable content to pass the main text minimum length check.</p></main>
    <img src="/_next/image?url=%2Fassets%2Flogo.png&w=256&q=75" alt="Logo">
  </body></html>`;
  const text = htmlToText(html, "https://example.com/");
  assert.match(text, /https:\/\/example\.com\/assets\/logo\.png \(Logo\)/);
  assert.ok(!text.includes("_next/image"));
});
