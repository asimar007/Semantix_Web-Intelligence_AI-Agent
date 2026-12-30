import * as cheerio from "cheerio";

const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36";

const MAX_LINKS = 20;
const MAX_IMAGES = 15;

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

function normalizeUrl(u: string) {
  try {
    const url = new URL(u);
    url.hash = "";
    // Optional: ensure no trailing slash except root
    if (url.pathname !== "/" && url.pathname.endsWith("/")) {
      url.pathname = url.pathname.slice(0, -1);
    }
    return url.href;
  } catch {
    return u;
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

    if (raw.startsWith("mailto:")) {
      emails.add(raw.slice(7));
      return;
    }

    const absolute = normalizeUrl(
      raw.startsWith("http") ? raw : new URL(raw, baseUrl).href
    );

    try {
      const host = new URL(absolute).hostname;
      if (host === baseHost) intLinks.add(absolute);
      else extLinks.add(absolute);
    } catch {
      /* ignore invalid */
    }
  });

  $("img[src]").each((_, el) => {
    const src = $(el).attr("src");
    if (!src) return;
    const absolute = normalizeUrl(
      src.startsWith("http") ? src : new URL(src, baseUrl).href
    );
    const alt = $(el).attr("alt");
    images.add(alt ? `${absolute} (${alt})` : absolute);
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
  UNWANTED.forEach((sel) => $(sel).remove());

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

// ponytail: static HTML only, no JS execution. Client-rendered pages come back
// thin and the /api/scrape route rejects them. Add a headless browser only if
// that turns out to matter.
export async function scrapeWebsite(url: string) {
  const res = await fetch(url, {
    headers: { "User-Agent": USER_AGENT },
    signal: AbortSignal.timeout(10000),
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch ${url}: ${res.status} ${res.statusText}`);
  }

  const $ = cheerio.load(await res.text());
  // Collect before extractMainText, which strips ad/popup nodes off the DOM.
  const links = collectLinks($, url);
  const content = extractMainText($);

  return (content + buildLinkBlock(links)).replace(/\s+/g, " ").trim();
}
