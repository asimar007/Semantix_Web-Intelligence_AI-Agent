import { AlignLeft } from "lucide-react";
import Markdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn } from "@/lib/utils";

const markdown: Components = {
  h1: (props) => <h3 {...props} className="mt-4 mb-1 text-lg font-medium" />,
  h2: (props) => <h4 {...props} className="mt-4 mb-1 text-base font-medium" />,
  h3: (props) => <h5 {...props} className="mt-3 mb-1 text-base font-medium" />,
  h4: (props) => <h6 {...props} className="mt-3 mb-1 text-sm font-medium" />,
  p: (props) => <p {...props} className="mb-3 leading-relaxed" />,
  ul: (props) => <ul {...props} className="my-3 list-disc space-y-1 pl-5" />,
  ol: (props) => <ol {...props} className="my-3 list-decimal space-y-1 pl-5" />,
  strong: (props) => <strong {...props} className="font-medium" />,
  em: (props) => <em {...props} className="italic" />,
  code: (props) => (
    <code
      {...props}
      className="rounded-md bg-ink/5 px-1.5 py-0.5 font-mono text-sm"
    />
  ),
  pre: (props) => (
    <pre
      {...props}
      className="my-3 overflow-x-auto rounded-xl border bg-soft-paper p-3 text-sm [&_code]:bg-transparent [&_code]:p-0"
    />
  ),
  blockquote: (props) => (
    <blockquote
      {...props}
      className="my-3 border-l-2 pl-3 text-graphite"
    />
  ),
  a: (props) => (
    <a
      {...props}
      target="_blank"
      rel="noopener noreferrer"
      className="underline decoration-warm-mist underline-offset-2 transition-colors hover:decoration-ink"
    />
  ),
  // Images sit inline, so several in one paragraph wrap into a gallery.
  img: ({ src, alt }) => (
    <a
      href={typeof src === "string" ? src : undefined}
      target="_blank"
      rel="noopener noreferrer"
      className="mr-2 mb-2 inline-block align-top"
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- images come from any site */}
      <img
        src={src}
        alt={alt ?? ""}
        title={alt}
        loading="lazy"
        referrerPolicy="no-referrer"
        className="h-28 w-40 rounded-xl border bg-soft-paper object-cover"
      />
    </a>
  ),
  table: (props) => (
    <div className="my-3 overflow-x-auto">
      <table {...props} className="w-full border-collapse text-sm" />
    </div>
  ),
  th: (props) => (
    <th {...props} className="border-b px-2 py-1.5 text-left font-medium" />
  ),
  td: (props) => <td {...props} className="border-b px-2 py-1.5" />,
};

// A question renders as the thread's heading; an answer as prose under it.
export default function MessageBubble({
  message,
  isUser,
  first,
}: {
  message: string;
  isUser: boolean;
  first: boolean;
}) {
  if (isUser) {
    return (
      <h2
        className={cn(
          "text-xl leading-snug break-words whitespace-pre-wrap text-ink sm:text-2xl",
          !first && "mt-8 border-t pt-8"
        )}
      >
        {message}
      </h2>
    );
  }

  return (
    <div className="mt-4">
      <div className="mb-2 flex items-center gap-2 text-sm text-graphite">
        <AlignLeft className="size-4" aria-hidden="true" />
        Answer
      </div>
      <div className="break-words text-ink [&>*:last-child]:mb-0">
        <Markdown remarkPlugins={[remarkGfm]} components={markdown}>
          {message}
        </Markdown>
      </div>
    </div>
  );
}
