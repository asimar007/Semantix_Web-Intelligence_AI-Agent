import type { RefObject } from "react";
import { ArrowUpRight, Loader2 } from "lucide-react";
import type { Message } from "@/hooks/useChat";
import MessageBubble from "./MessageBubble";

const quickQuestions = [
  "Summarize this website",
  "What are the key topics?",
  "Extract all links and images",
  "Find important information",
];

export default function MessageList({
  messages,
  isLoading,
  messagesEndRef,
  currentUrl,
  onSendMessage,
}: {
  messages: Message[];
  isLoading: boolean;
  messagesEndRef: RefObject<HTMLDivElement | null>;
  currentUrl: string;
  onSendMessage: (message: string) => void;
}) {
  return (
    <div className="flex-1 overflow-y-auto">
      <div className="mx-auto max-w-[720px] px-4 py-8 sm:px-6">
        {messages.length === 0 && (
          <div className="pt-[10vh] animate-in fade-in duration-500">
            <h2 className="text-2xl text-ink">What do you want to know?</h2>
            <p className="mt-1 truncate text-sm text-graphite">
              Answers come only from {currentUrl}
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {quickQuestions.map((question) => (
                <button
                  key={question}
                  onClick={() => onSendMessage(question)}
                  className="card flex items-center justify-between gap-3 px-4 py-3 text-left text-ink transition-colors hover:bg-linen"
                >
                  {question}
                  <ArrowUpRight
                    className="size-4 shrink-0 text-graphite"
                    aria-hidden="true"
                  />
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((message, index) => (
          <MessageBubble
            key={index}
            message={message.text}
            isUser={message.isUser}
            first={index === 0}
          />
        ))}

        {isLoading && (
          <div className="mt-4" role="status">
            <div className="mb-3 flex items-center gap-2 text-sm text-graphite">
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              Reading the site…
            </div>
            <div className="space-y-2" aria-hidden="true">
              <div className="h-3 w-full animate-pulse rounded-full bg-ink/5" />
              <div className="h-3 w-11/12 animate-pulse rounded-full bg-ink/5" />
              <div className="h-3 w-2/3 animate-pulse rounded-full bg-ink/5" />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
    </div>
  );
}
