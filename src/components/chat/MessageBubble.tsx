import { Bug, Bot } from "lucide-react";
import Markdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

const markdown: Components = {
  h1: (props) => <h3 {...props} className="font-bold text-base mt-3 mb-1" />,
  h2: (props) => <h4 {...props} className="font-bold text-base mt-3 mb-1" />,
  h3: (props) => <h5 {...props} className="font-bold text-sm mt-2 mb-1" />,
  h4: (props) => <h6 {...props} className="font-bold text-sm mt-2 mb-1" />,
  p: (props) => <p {...props} className="mb-2 leading-relaxed" />,
  ul: (props) => <ul {...props} className="list-disc pl-5 my-2 space-y-1" />,
  ol: (props) => <ol {...props} className="list-decimal pl-5 my-2 space-y-1" />,
  strong: (props) => <strong {...props} className="font-bold" />,
  em: (props) => <em {...props} className="italic text-foreground/80" />,
  code: (props) => (
    <code
      {...props}
      className="bg-muted px-1.5 py-0.5 rounded text-sm font-mono border"
    />
  ),
  pre: (props) => (
    <pre
      {...props}
      className="bg-muted border rounded-lg p-3 my-2 overflow-x-auto text-sm"
    />
  ),
  blockquote: (props) => (
    <blockquote
      {...props}
      className="border-l-2 border-primary/40 pl-3 my-2 italic text-foreground/80"
    />
  ),
  a: (props) => (
    <a
      {...props}
      target="_blank"
      rel="noopener noreferrer"
      className="text-primary hover:text-primary/80 underline decoration-1 hover:decoration-2 transition-all"
    />
  ),
  table: (props) => (
    <div className="overflow-x-auto my-2">
      <table {...props} className="w-full text-sm border-collapse" />
    </div>
  ),
  th: (props) => (
    <th
      {...props}
      className="border border-border px-2 py-1 text-left font-semibold bg-muted/40"
    />
  ),
  td: (props) => <td {...props} className="border border-border px-2 py-1" />,
};

export default function MessageBubble({
  message,
  isUser,
}: {
  message: string;
  isUser: boolean;
}) {
  return (
    <div
      className={`w-full ${
        isUser ? "bg-muted/10" : "bg-transparent"
      } border-b border-border/40`}
    >
      <div className="flex p-4 gap-4 text-base md:gap-6 md:max-w-5xl md:py-3 lg:px-8 m-auto">
        {/* Avatar */}
        <div className="flex-shrink-0">
          <div
            className={`h-8 w-8 rounded-lg flex items-center justify-center ${
              isUser
                ? "text-primary bg-primary/10"
                : "text-emerald-500 bg-emerald-500/10"
            }`}
          >
            {isUser ? <Bug className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
          </div>
        </div>

        {/* Message Content */}
        <div className="flex-1 min-w-0">
          <div className="font-semibold text-sm mb-1 opacity-90 text-foreground/80">
            {isUser ? "You" : "Semantix AI"}
          </div>
          <div className="break-words leading-relaxed text-foreground [&>*:last-child]:mb-0">
            <Markdown remarkPlugins={[remarkGfm]} components={markdown}>
              {message}
            </Markdown>
          </div>
        </div>
      </div>
    </div>
  );
}
