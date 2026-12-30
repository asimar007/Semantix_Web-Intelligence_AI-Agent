import Link from "next/link";
import { BookOpen, Code, Newspaper, PenLine } from "lucide-react";
import UrlForm from "@/components/UrlForm";

const sections = [
  ["#features", "Features"],
  ["#architecture", "Architecture"],
  ["#faq", "FAQ"],
];

// Static HTML pages, so the scraper can read them.
const examples = [
  {
    url: "https://en.wikipedia.org/wiki/Retrieval-augmented_generation",
    title: "Retrieval-augmented generation",
    description: "Wikipedia article",
    icon: BookOpen,
  },
  {
    url: "https://react.dev/learn",
    title: "React quick start",
    description: "Official React docs",
    icon: Code,
  },
  {
    url: "https://news.ycombinator.com",
    title: "Hacker News",
    description: "Today's front page",
    icon: Newspaper,
  },
  {
    url: "https://paulgraham.com/greatwork.html",
    title: "How to Do Great Work",
    description: "Essay by Paul Graham",
    icon: PenLine,
  },
];

const Hero = () => {
  return (
    <section className="flex flex-col items-center pb-20">
      <nav aria-label="Sections" className="flex gap-6 pt-6">
        {sections.map(([href, label]) => (
          <a
            key={href}
            href={href}
            className="text-graphite transition-colors hover:text-ink"
          >
            {label}
          </a>
        ))}
      </nav>

      <h1 className="mt-20 text-5xl text-ink sm:mt-28 sm:text-6xl">semantix</h1>
      <p className="mt-3 max-w-md text-center text-graphite">
        Turn any website into a knowledge base you can ask questions.
      </p>

      <UrlForm action="/playground" className="mt-8 w-full max-w-[640px]" />

      <ul className="mt-4 grid w-full max-w-[640px] gap-3 sm:grid-cols-2">
        {examples.map(({ url, title, description, icon: Icon }) => (
          <li key={url}>
            <Link
              href={`/playground?url=${encodeURIComponent(url)}`}
              className="card flex h-full items-start gap-3 px-4 py-3 transition-colors hover:bg-linen"
            >
              <Icon className="mt-0.5 size-4 shrink-0 text-ink" aria-hidden="true" />
              <span>
                <span className="block text-ink">{title}</span>
                <span className="block text-sm text-graphite">{description}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default Hero;
