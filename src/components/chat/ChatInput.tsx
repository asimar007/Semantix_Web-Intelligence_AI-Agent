import type { RefObject, SyntheticEvent } from "react";
import { ArrowUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export default function ChatInput({
  inputValue,
  setInputValue,
  isLoading,
  inputRef,
  onSendMessage,
}: {
  inputValue: string;
  setInputValue: (value: string) => void;
  isLoading: boolean;
  inputRef: RefObject<HTMLTextAreaElement | null>;
  onSendMessage: (message: string) => void;
}) {
  const handleSubmit = (e: SyntheticEvent) => {
    e.preventDefault();
    onSendMessage(inputValue);
  };

  return (
    <div className="px-4 pt-2 pb-4 sm:px-6">
      <form
        onSubmit={handleSubmit}
        className="search-field mx-auto flex max-w-[720px] items-end gap-2 p-2 pl-4"
      >
        <Textarea
          ref={inputRef}
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Ask a follow-up…"
          aria-label="Message Semantix AI"
          disabled={isLoading}
          maxLength={2000} // the /api/chat limit
          rows={1}
          className="field-sizing-content max-h-[200px] flex-1 resize-none py-1.5 leading-normal"
          onKeyDown={(e) => {
            // isComposing: Enter that confirms an IME word (Japanese,
            // Chinese) must not send the message.
            if (
              e.key === "Enter" &&
              !e.shiftKey &&
              !e.nativeEvent.isComposing
            ) {
              e.preventDefault();
              handleSubmit(e);
            }
          }}
        />
        <Button
          type="submit"
          size="icon"
          disabled={!inputValue.trim() || isLoading}
          aria-label="Send message"
        >
          <ArrowUp />
        </Button>
      </form>
      <p className="mx-auto mt-2 max-w-[720px] text-center text-[11px] text-ash">
        Semantix can make mistakes. Check important information.
      </p>
    </div>
  );
}
