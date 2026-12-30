"use client";

import { Globe, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

import { useChat } from "@/hooks/useChat";
import MessageList from "./MessageList";
import ChatInput from "./ChatInput";

export default function ChatInterface({
  currentUrl,
  onClose,
}: {
  currentUrl: string;
  onClose: () => void;
}) {
  const {
    messages,
    inputValue,
    setInputValue,
    isLoading,
    messagesEndRef,
    inputRef,
    sendMessage,
  } = useChat(currentUrl);

  return (
    <div className="flex h-full flex-col">
      <header className="flex items-center justify-between gap-3 border-b px-4 py-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-2 text-sm text-graphite">
          <Globe className="size-4 shrink-0" aria-hidden="true" />
          <span className="truncate">{currentUrl}</span>
        </div>
        <Button variant="ghost" size="sm" onClick={onClose}>
          <Plus />
          New chat
        </Button>
      </header>

      <MessageList
        messages={messages}
        isLoading={isLoading}
        messagesEndRef={messagesEndRef}
        currentUrl={currentUrl}
        onSendMessage={sendMessage}
      />

      <ChatInput
        inputValue={inputValue}
        setInputValue={setInputValue}
        isLoading={isLoading}
        inputRef={inputRef}
        onSendMessage={sendMessage}
      />
    </div>
  );
}
