# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

People who need to understand a specific website's content quickly and do not want to sign up, upload anything, or configure a tool first. They arrive with a URL in hand and a question about it — developers scanning unfamiliar docs, researchers pulling facts off a page, anyone evaluating a site they did not write.

Semantix is being built as a real product for real visitors, not a portfolio demo. There is currently no account model, so every visitor is anonymous and interchangeable.

## Product Purpose

Turn any publicly reachable URL into a knowledge base the visitor can ask questions about in natural language. The visitor pastes a URL, watches it get scraped, chunked, embedded, and stored, then chats with the result.

Success is a visitor going from URL to a useful answer in one sitting, without an account and without reading instructions.

## Positioning

Speed and zero setup. Paste a URL, be chatting in seconds — no account, no file upload, no configuration. Competing "chat with any website" tools generally gate on sign-up or an upload step; Semantix's claim is that the path from URL to first answer is shorter than anyone else's.

Future work is held to this. Anything that adds a step between arriving and asking the first question works against the product's only differentiator.

## Operating Context

- Deployed on Vercel. Next.js App Router defaults apply; there is no `vercel.json`, so serverless function limits are whatever the account's plan grants.
- Three server routes carry the whole product: `/api/scrape` (fetch and extract), `/api/embed` (chunk, embed, store), `/api/chat` (embed query, search, generate).
- Two external services are hard dependencies: Google Gemini (embeddings and generation) and Pinecone (vector storage). Neither has a fallback; if either is down or unkeyed, the product does not function.
- The entire visitor-facing flow lives at `/playground`. The root route is a marketing landing page.
- Local development runs on Bun (`bun run dev`); the repo's lockfile is `bun.lock`.

## Capabilities and Constraints

**Confirmed capabilities**

- Static HTML scraping via `fetch` + Cheerio, with main-content heuristics (`main`, `article`, `[role=main]`, content-class selectors, then paragraphs, then body).
- Alongside prose, the scraper extracts emails, internal links, external links, and images with alt text, and appends them to the indexed content.
- Recursive character chunking (800 chars, 100 overlap) with a project-owned splitter; covered by `src/lib/embedder.test.ts`.
- Batch embedding through `gemini-embedding-001` (3072 dimensions), one API call per document.
- Pinecone serverless index `website-chunks-google`, one namespace per URL keyed by a 32-character SHA-256 prefix; re-scraping a URL replaces its namespace wholesale.
- Answer generation through `gemini-2.5-flash`, capped at 1000 output tokens.
- Markdown answers render with GitHub-flavored extensions, including tables and blockquotes.

**Confirmed constraints**

- **Static HTML only.** JavaScript-rendered sites and SPAs are explicitly out of scope. A previous "dual-engine" Puppeteer path existed but was non-functional (it called `page.waitForTimeout`, removed in Puppeteer v22) and has been deleted. This is a settled product decision, not a temporary gap.
- Scrape fetch times out at 10 seconds. Content is truncated at 50,000 characters and 50 chunks, so long sites are indexed only in part.
- Pages yielding under 50 characters of content are rejected with an error rather than indexed.
- The assistant refuses questions not answerable from the scraped context by design; it will not answer general knowledge.
- `/api/embed` declares `maxDuration = 300`. Whether the deployment actually gets 300 seconds depends on the Vercel plan and whether Fluid compute is enabled — unverified.

**Known gaps, deliberately deferred**

- **No authentication, sessions, or per-user isolation.** Namespaces are keyed by URL alone, so any visitor can query a site any other visitor has already scraped. Accepted for now; isolation is intended once there are real users, with no timeline.
- No rate limiting, quotas, or abuse controls on any route. Any visitor can trigger unbounded scraping and embedding spend.
- No history, saved sessions, or multi-URL support — one URL at a time, lost on reload.
- The Pinecone index holds 370 vectors in the default namespace, orphaned by the move to per-URL namespaces. Nothing reads them.
- The `GOOGLE_API_KEY` currently in `.env` is rejected by Google as invalid, so no Gemini path can be verified end to end until it is replaced.

**Copy that contradicts the above**

`README.md`, `src/components/features.tsx`, and `src/components/faq.tsx` still claim a hybrid Cheerio + Puppeteer scraper that "handles complex SPAs", plus LangChain text splitting and Radix UI, none of which remain in the codebase. This copy is known-false and slated for correction.

## Brand Commitments

- Name: **Semantix**. The assistant persona is "Semantix AI", described in the system prompt as "an advanced Web Intelligence Agent".
- Logo mark: the Lucide `Bug` icon in blue, paired with the wordmark. The same icon doubles as the user avatar in chat.
- Assistant voice, as pinned in the system prompt: professional, concise, intelligent, objective. No robotic filler openers — answers start at the value.
- The assistant is strictly bound to scraped context and politely refuses off-context questions naming the site it is tuned to.
- Owner's public links are part of the product surface: GitHub `asimar007/Semantix_Web-Intelligence_AI-Agent`, X `@asim_ar007`.
- The project is open-source and self-hostable; the README documents local setup.

## Evidence on Hand

- Real product screenshots: `public/images/landing-page.png`, `public/images/chat-interface.png`.
- Technology logos used in the architecture section: `public/images/NextJS.png`, `GoogleGemini.png`, `pinecone.png`, `LangchainJS.png`. The LangChain logo now represents a removed dependency.
- Public GitHub repository with setup documentation.

**Absent — must not be fabricated by future work:** no testimonials, no named customers or logos, no usage or traffic numbers, no benchmarks, no accuracy claims, no pricing, no SLA or uptime commitment, no security audit or compliance certification. The FAQ's existing claim about "industry-standard encryption" is unsubstantiated by anything in the codebase and should not be expanded on.

## Product Principles

1. **Nothing stands between arriving and asking.** Zero setup is the entire position. Any new step in the URL-to-first-answer path must earn itself against that.
2. **Show the work, honestly.** The processing terminal exists to make the pipeline legible. It must reflect real progress — fabricated delays and fake steps were removed deliberately and must not return.
3. **Never claim a capability the code does not have.** Marketing copy is held to what actually ships; the SPA claim is the cautionary example.
4. **Answer only from the source.** The assistant's value is being bound to the scraped site. Loosening that into general chat would make it interchangeable with every other chatbot.
5. **Anonymous by default is a deliberate trade, not an oversight.** It buys the zero-setup position at the cost of isolation and abuse control; both costs are recorded, not forgotten.
