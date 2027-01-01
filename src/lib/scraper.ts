import { lookup } from "node:dns/promises";
import { BlockList } from "node:net";
import * as cheerio from "cheerio";

const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36";

const MAX_LINKS = 20;
const MAX_IMAGES = 15;
const MAX_BYTES = 5 * 1024 * 1024;
const MAX_REDIRECTS = 3;
const TIMEOUT_MS = 10000;
const MIN_MAIN_TEXT = 50;

// Addresses no public website lives on. IPv4-mapped IPv6 addresses
// (::ffff:10.0.0.1) are matched by the IPv4 rules automatically.
const PRIVATE = new BlockList();
for (const [network, prefix] of [
  ["0.0.0.0", 8], // "this network"
  ["10.0.0.0", 8], // private
  ["100.64.0.0", 10], // carrier-grade NAT
  ["127.0.0.0", 8], // loopback
  ["169.254.0.0", 16], // link-local, cloud metadata
  ["172.16.0.0", 12], // private
  ["192.0.0.0", 24], // protocol assignments
  ["192.168.0.0", 16], // private
  ["198.18.0.0", 15], // benchmarking
  ["224.0.0.0", 3], // multicast and reserved
] as const) {
  PRIVATE.addSubnet(network, prefix, "ipv4");
}
PRIVATE.addAddress("::", "ipv6"); // unspecified
PRIVATE.addAddress("::1", "ipv6"); // loopback
PRIVATE.addSubnet("fc00::", 7, "ipv6"); // unique local
PRIVATE.addSubnet("fe80::", 10, "ipv6"); // link-local
PRIVATE.addSubnet("ff00::", 8, "ipv6"); // multicast

const UNWANTED = [
  "script",
  "style",
  ".advertisement",
  ".ads",
  ".popup",
  ".modal",
];
const MAIN_SELECTORS = [
  "main",
  "article",
  '[role="main"]',
  ".content",
  ".main-content",
  ".post-content",
  ".article-content",
];

// Rejects anything but http(s) to a public address, so users cannot make the
// server read localhost, the private network or cloud metadata endpoints.
// shortcut: checks DNS, then fetch resolves again, so a host whose DNS flips
// between the two (DNS rebinding) gets through. Pin the checked address with
// an undici dispatcher if this runs next to sensitive internal services.
export async function assertPublicUrl(url: URL) {
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error("Only http and https addresses are supported");
  }
  const host = url.hostname.replace(/^\[|\]$/g, "");
  const addresses = await lookup(host, { all: true }).catch(() => {
    throw new Error(`Could not find ${url.hostname}`);
  });
  for (const { address, family } of addresses) {
    if (PRIVATE.check(address, family === 6 ? "ipv6" : "ipv4")) {
      throw new Error("Addresses on private networks are not allowed");
    }
  }
}

// Absolute http(s) URL without hash or trailing slash. Null for javascript:,
// tel:, data: and anything that does not parse, so one bad link is skipped.
function toHttpUrl(raw: string, base: string): URL | null {
  try {
    const url = new URL(raw, base);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    url.hash = "";
    if (url.pathname !== "/" && url.pathname.endsWith("/")) {
      url.pathname = url.pathname.slice(0, -1);
    }
    return url;
  } catch {
    return null;
  }
}

function collectLinks($: cheerio.CheerioAPI, baseUrl: string) {
  const baseHost = new URL(baseUrl).hostname;
  const emails = new Set<string>();
  const extLinks = new Set<string>();
  const intLinks = new Set<string>();
  const images = new Set<string>();

  $("a[href]").each((_, el) => {
    const raw = $(el).attr("href");
    if (!raw || raw.startsWith("#")) return;

    if (/^mailto:/i.test(raw)) {
      const addr = raw.slice(7).split(/[?#]/)[0].trim();
      if (addr) emails.add(addr);
      return;
    }

    const url = toHttpUrl(raw, baseUrl);
    if (!url) return;
    (url.hostname === baseHost ? intLinks : extLinks).add(url.href);
  });

  $("img[src]").each((_, el) => {
    const src = $(el).attr("src");
    let url = src ? toHttpUrl(src, baseUrl) : null;
    // Next.js optimizer URLs (/_next/image?url=...) wrap the real file.
    const inner = url?.pathname === "/_next/image" && url.searchParams.get("url");
    if (url && inner) url = toHttpUrl(inner, url.href);
    if (!url) return;
    const alt = $(el).attr("alt");
    images.add(alt ? `${url.href} (${alt})` : url.href);
  });

  // Emails from text
  const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;
  const textEmails = $("body").text().match(emailRegex);
  if (textEmails) textEmails.forEach((e) => emails.add(e));

  return { emails, extLinks, intLinks, images };
}

function buildLinkBlock({
  emails,
  extLinks,
  intLinks,
  images,
}: ReturnType<typeof collectLinks>) {
  const lines: string[] = [];
  if (emails.size) lines.push("\n--- Emails ---", ...emails);
  if (intLinks.size)
    lines.push(
      "\n--- Internal Links ---",
      ...Array.from(intLinks).slice(0, MAX_LINKS)
    );
  if (extLinks.size)
    lines.push(
      "\n--- External Links ---",
      ...Array.from(extLinks).slice(0, MAX_LINKS)
    );
  if (images.size)
    lines.push("\n--- Images ---", ...Array.from(images).slice(0, MAX_IMAGES));
  return lines.length ? "\n\n" + lines.join("\n") : "";
}

function extractMainText($: cheerio.CheerioAPI) {
  let best = "";
  for (const sel of MAIN_SELECTORS) {
    const txt = $(sel).text().trim();
    if (txt.length > best.length) best = txt;
  }

  if (best.length < 100) {
    const paraText = $("p")
      .map((_, el) => $(el).text().trim())
      .get()
      .join(" ");
    if (paraText.length > best.length) best = paraText;
  }

  if (best.length < 50) best = $("body").text().trim();
  return best;
}

const networkError = (error: unknown): never => {
  throw new Error(
    (error as Error).name === "TimeoutError"
      ? "The website took too long to respond"
      : "Could not reach the website"
  );
};

const cancelBody = (res: Response) => res.body?.cancel().catch(() => {});

// Follows redirects by hand so every hop passes assertPublicUrl, and reads at
// most MAX_BYTES so a huge or endless response cannot exhaust memory.
export async function fetchHtml(start: URL) {
  const signal = AbortSignal.timeout(TIMEOUT_MS);
  let url = start;
  let res: Response;

  for (let hops = 0; ; hops++) {
    await assertPublicUrl(url);
    res = await fetch(url, {
      headers: { "User-Agent": USER_AGENT },
      redirect: "manual",
      signal,
    }).catch(networkError);

    const location = res.headers.get("location");
    if (res.status < 300 || res.status >= 400 || !location) break;
    await cancelBody(res);
    if (hops === MAX_REDIRECTS) {
      throw new Error("The website redirected too many times");
    }
    try {
      url = new URL(location, url);
    } catch {
      throw new Error("The website sent an invalid redirect address");
    }
  }

  if (!res.ok) {
    await cancelBody(res);
    throw new Error(`Failed to fetch ${url.href}: ${res.status} ${res.statusText}`);
  }
  const type = res.headers.get("content-type");
  if (type && !/html/i.test(type)) {
    await cancelBody(res);
    throw new Error("This address is not a web page");
  }

  const reader = res.body?.getReader();
  if (!reader) return { html: "", url };

  const decoder = new TextDecoder();
  let html = "";
  let bytes = 0;
  while (bytes < MAX_BYTES) {
    const { done, value } = await reader.read().catch(networkError);
    if (done) return { html: html + decoder.decode(), url };
    bytes += value.length;
    html += decoder.decode(value, { stream: true });
  }
  // shortcut: pages over MAX_BYTES are cut off, not rejected. The main text
  // is almost always near the top; reject instead if that proves wrong.
  await reader.cancel().catch(() => {});
  return { html, url };
}

function normalizeWhitespace(text: string) {
  return text
    .replace(/[^\S\n]+/g, " ")
    .replace(/ ?\n ?/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

// Page text plus its links, with line breaks kept so chunkText can split on
// paragraphs and lines. Returns "" when main text alone is too short (e.g. an
// empty client-rendered shell with only nav links).
export function htmlToText(html: string, pageUrl: string) {
  const $ = cheerio.load(html);
  // Strip scripts, styles and ad/popup nodes before scanning for emails or text.
  UNWANTED.forEach((sel) => $(sel).remove());

  const content = normalizeWhitespace(extractMainText($));
  if (content.length < MIN_MAIN_TEXT) return "";

  const links = normalizeWhitespace(buildLinkBlock(collectLinks($, pageUrl)));
  // Put the compact link/email/image block first so long pages don't lose it
  // when chunkText stops at MAX_CHUNKS.
  return links ? `${links}\n\n${content}` : content;
}

// ponytail: static HTML only, no JS execution. Client-rendered pages come back
// thin and the /api/process route rejects them. Add a headless browser only if
// that turns out to matter.
export async function scrapeWebsite(url: string) {
  const page = await fetchHtml(new URL(url));
  // Resolve relative links against the final address, after redirects.
  return htmlToText(page.html, page.url.href);
}
