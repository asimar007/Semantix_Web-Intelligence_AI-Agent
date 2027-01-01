import { Bot, ChartPie, Search, Database, Zap, Globe } from "lucide-react";

const features = [
  {
    icon: Globe,
    title: "Fast static scraping",
    description:
      "Fetches and parses static HTML with Cheerio, pulling main content plus links, images, and contact emails.",
  },
  {
    icon: Database,
    title: "Vector database storage",
    description:
      "Pinecone integration with cloud-based storage and semantic search capabilities.",
  },
  {
    icon: Bot,
    title: "AI-powered processing",
    description:
      "Smart text chunking and semantic embeddings using Google Gemini's latest models.",
  },
  {
    icon: Search,
    title: "Semantic search",
    description:
      "Cosine similarity search across a namespace per site, so answers only ever draw from the URL you loaded.",
  },
  {
    icon: ChartPie,
    title: "Clear processing feedback",
    description:
      "Simple status and error reporting while the server scrapes, embeds, and indexes the page.",
  },
  {
    icon: Zap,
    title: "Performance optimized",
    description:
      "Every chunk embedded in a single batched API call, with content limits that keep processing predictable.",
  },
];

const Features = () => {
  return (
    <section id="features" className="scroll-mt-6 border-t py-16">
      <p className="text-xs text-graphite">Features</p>
      <h2 className="mt-1 text-2xl text-ink">Advanced AI capabilities</h2>
      <div className="mt-8 grid gap-3 sm:grid-cols-2">
        {features.map(({ icon: Icon, title, description }) => (
          <div key={title} className="card flex items-start gap-3 p-4">
            <Icon className="mt-0.5 size-4 shrink-0 text-ink" aria-hidden="true" />
            <div>
              <h3 className="text-ink">{title}</h3>
              <p className="mt-1 text-sm text-graphite">{description}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default Features;
