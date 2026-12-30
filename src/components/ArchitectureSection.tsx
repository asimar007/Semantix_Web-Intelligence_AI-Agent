import Image from "next/image";

const stack = [
  { src: "/images/nextjs.webp", name: "Next.js 16", role: "React 19 with App Router" },
  { src: "/images/google-gemini.webp", name: "Google Gemini", role: "AI embeddings & processing" },
  // Opaque white-background image: clipped to a disc so it reads as a mark.
  { src: "/images/pinecone.webp", name: "Pinecone", role: "Vector database storage", round: true },
  { src: "/images/cheerio.svg", name: "Cheerio", role: "HTML parsing & content extraction" },
];

export function ArchitectureSection() {
  return (
    <section id="architecture" className="scroll-mt-6 border-t py-16">
      <p className="text-xs text-graphite">Architecture</p>
      <h2 className="mt-1 text-2xl text-ink">Built on modern architecture</h2>
      <p className="mt-2 text-graphite">
        Leveraging the latest technologies for performance and scalability.
      </p>

      <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stack.map(({ src, name, role, round }) => (
          <div key={name} className="card flex flex-col gap-3 p-4">
            <Image
              src={src}
              alt=""
              width={32}
              height={32}
              className={round ? "size-8 rounded-full" : "size-8"}
            />
            <div>
              <h3 className="text-ink">{name}</h3>
              <p className="mt-1 text-sm text-graphite">{role}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
