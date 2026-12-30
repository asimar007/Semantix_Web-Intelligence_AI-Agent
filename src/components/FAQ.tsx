import { Plus } from "lucide-react";

const faq = [
  {
    question: "What is Semantix AI?",
    answer:
      "Semantix is an intelligent web scraping and analysis platform. It turns any website into a searchable knowledge base using advanced AI to understand and answer questions about the content.",
  },
  {
    question: "How does the scraping work?",
    answer:
      "Semantix fetches the page and extracts its main content, along with links, images, and any contact emails. It reads static HTML, so pages that render their content entirely in JavaScript are not supported.",
  },
  {
    question: "Which AI models are used?",
    answer:
      "The platform leverages Google Gemini AI for powerful text embedding and natural language generation, enabling accurate and context-aware responses.",
  },
  {
    question: "Can I run this locally?",
    answer:
      "Yes! Semantix is open-source. You can clone the repository, set up your environment variables, and run it locally with Node.js and Next.js.",
  },
  {
    question: "What type of content can I query?",
    answer:
      "You can input any publicly accessible URL. The system processes text content, documentation, articles, and more, making them instantly queryable via chat.",
  },
  {
    question: "Is my data secure?",
    answer:
      "API keys stay server-side and never reach the browser, and all traffic runs over HTTPS. Scraped content is stored in Pinecone keyed by URL. Semantix has no accounts yet, so treat it as a public tool and avoid processing pages behind a login or containing anything private.",
  },
];

const FAQ = () => {
  return (
    <section id="faq" className="scroll-mt-6 border-t py-16">
      <p className="text-xs text-graphite">FAQ</p>
      <h2 className="mt-1 text-2xl text-ink">Frequently asked questions</h2>

      <div className="mt-8 divide-y border-y">
        {faq.map(({ question, answer }) => (
          <details key={question} className="group py-4">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-ink [&::-webkit-details-marker]:hidden">
              {question}
              <Plus
                className="size-4 shrink-0 text-graphite transition-transform group-open:rotate-45"
                aria-hidden="true"
              />
            </summary>
            <p className="mt-2 pr-8 text-sm leading-relaxed text-graphite">
              {answer}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
};

export default FAQ;
