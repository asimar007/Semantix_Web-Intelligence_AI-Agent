import { Bot, ChartPie, Search, Database, Zap, Globe } from "lucide-react";

const features = [
  {
    icon: Globe,
    title: "Fast Static Scraping",
    description:
      "Fetches and parses static HTML with Cheerio, pulling main content plus links, images, and contact emails.",
  },
  {
    icon: Database,
    title: "Vector Database Storage",
    description:
      "PineconeDB integration with cloud-based storage and semantic search capabilities",
  },
  {
    icon: Bot,
    title: "AI-Powered Processing",
    description:
      "Smart text chunking and semantic embeddings using Google Gemini's latest models.",
  },
  {
    icon: Search,
    title: "Semantic Search",
    description:
      "Cosine similarity search across a namespace per site, so answers only ever draw from the URL you loaded.",
  },
  {
    icon: ChartPie,
    title: "Transparent Processing",
    description:
      "A step-by-step terminal view that tracks the real scrape, embed, and store pipeline as it runs.",
  },
  {
    icon: Zap,
    title: "Performance Optimized",
    description:
      "Every chunk embedded in a single batched API call, with content limits that keep processing predictable.",
  },
];

const Features = () => {
  return (
    <div id="features" className="w-full py-12 px-6">
      <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-center">
        Advanced AI Capabilities
      </h2>
      <div className="w-full max-w-screen-lg mx-auto mt-10 sm:mt-16 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {features.map((feature) => (
          <div
            key={feature.title}
            className="flex flex-col bg-background border rounded-xl py-6 px-5"
          >
            <div className="mb-3 h-10 w-10 flex items-center justify-center bg-muted rounded-full">
              <feature.icon className="h-6 w-6" />
            </div>
            <span className="text-lg font-semibold">{feature.title}</span>
            <p className="mt-1 text-foreground/80 text-[15px]">
              {feature.description}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Features;
