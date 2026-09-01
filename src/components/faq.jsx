import { Brain, Code, FileText, Globe, ShieldCheck, Zap } from "lucide-react";

const faq = [
  {
    icon: Brain,
    question: "What is Semantix AI?",
    answer:
      "Semantix is an intelligent web scraping and analysis platform. It turns any website into a searchable knowledge base using advanced AI to understand and answer questions about the content.",
  },
  {
    icon: Globe,
    question: "How does the scraping work?",
    answer:
      "Semantix fetches the page and extracts its main content, along with links, images, and any contact emails. It reads static HTML, so pages that render their content entirely in JavaScript are not supported.",
  },
  {
    icon: Zap,
    question: "Which AI models are used?",
    answer:
      "The platform leverages Google Gemini AI for powerful text embedding and natural language generation, enabling accurate and context-aware responses.",
  },
  {
    icon: Code,
    question: "Can I run this locally?",
    answer:
      "Yes! Semantix is open-source. You can clone the repository, set up your environment variables, and run it locally with Node.js and Next.js.",
  },
  {
    icon: FileText,
    question: "What type of content can I query?",
    answer:
      "You can input any publicly accessible URL. The system processes text content, documentation, articles, and more, making them instantly queryable via chat.",
  },
  {
    icon: ShieldCheck,
    question: "Is my data secure?",
    answer:
      "API keys stay server-side and never reach the browser, and all traffic runs over HTTPS. Scraped content is stored in Pinecone keyed by URL. Semantix has no accounts yet, so treat it as a public tool and avoid processing pages behind a login or containing anything private.",
  },
];

const FAQ = () => {
  return (
    <div
      id="faq"
      className="min-h-screen flex items-center justify-center px-6 py-12"
    >
      <div className="max-w-screen-lg">
        <h2 className="text-3xl md:text-5xl !leading-[1.15] font-bold tracking-tight text-center">
          Frequently Asked Questions
        </h2>
        <p className="mt-3 text-center text-muted-foreground">
          Quick answers to common questions about our products and services.
        </p>

        <div className="mt-12 grid md:grid-cols-2 bg-background rounded-xl overflow-hidden outline outline-[1px] outline-border outline-offset-[-1px]">
          {faq.map(({ question, answer, icon: Icon }) => (
            <div key={question} className="border p-6 -mt-px -ml-px">
              <div className="h-8 w-8 flex items-center justify-center rounded-full bg-accent">
                <Icon className="h-4 w-4" />
              </div>
              <div className="mt-3 mb-2 flex items-start gap-2 text-lg font-semibold tracking-tight">
                <span>{question}</span>
              </div>
              <p className="text-sm">{answer}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default FAQ;
