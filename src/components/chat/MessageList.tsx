import type { RefObject } from "react";
import { Loader2 } from "lucide-react";
import type { Message } from "@/hooks/useChat";
import MessageBubble from "./MessageBubble";

export default function MessageList({
  messages,
  isLoading,
  messagesEndRef,
}: {
  messages: Message[];
  isLoading: boolean;
  messagesEndRef: RefObject<HTMLDivElement | null>;
}) {
  return (
    <div className="flex-1 overflow-y-auto">
      <div className="mx-auto max-w-[720px] px-4 py-8 sm:px-6">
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
