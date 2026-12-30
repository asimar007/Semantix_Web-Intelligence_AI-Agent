"use client";

import { useEffect, useRef, useState } from "react";
import ChatInterface from "@/components/chat/ChatInterface";
import ProcessingTerminal from "@/components/ProcessingTerminal";
import UrlForm from "@/components/UrlForm";

export default function Playground({ initialUrl }: { initialUrl: string }) {
  const [url, setUrl] = useState(initialUrl);
  const [currentUrl, setCurrentUrl] = useState("");
  // A ?url= arrival starts processing at once, so start in that state.
  const [isProcessing, setIsProcessing] = useState(Boolean(initialUrl));
  const [currentStep, setCurrentStep] = useState(initialUrl ? 2 : -1);
  const [processingError, setProcessingError] = useState("");

  // One request scrapes, embeds and stores the site on the server.
  // State changes only after the await, so the effect below may call it.
  const processUrl = async (target: string) => {
    try {
      const response = await fetch("/api/process", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ url: target.trim() }),
      });

      // A platform error page (a timeout, say) is not JSON.
      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data.url) {
        throw new Error(data.error || "Failed to process website");
      }

      setCurrentStep(6);
      // The server's normalized URL is the key the content is stored under.
      setCurrentUrl(data.url);
    } catch (error) {
      setProcessingError((error as Error).message);
    } finally {
      setIsProcessing(false);
    }
  };

  // The ref stops React Strict Mode's second effect run from processing twice.
  const started = useRef(false);
  useEffect(() => {
    if (initialUrl && !started.current) {
      started.current = true;
      processUrl(initialUrl);
    }
  }, [initialUrl]);

  // The input is type="url" and required, so the browser rejects bad URLs first.
  const handleUrlSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setProcessingError("");
    setIsProcessing(true);
    setCurrentStep(2);
    processUrl(url);
  };

  if (currentUrl) {
    // Height fills the viewport below the mobile top bar (h-14).
    return (
      <div className="h-[calc(100dvh-3.5rem)] animate-in fade-in duration-300 md:h-dvh">
        {/* key: a new URL remounts the chat, so useChat starts a fresh conversation */}
        <ChatInterface
          key={currentUrl}
          currentUrl={currentUrl}
          onClose={() => setCurrentUrl("")}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[640px] px-4 pt-[18vh] pb-16">
      <h1 className="text-center text-3xl text-ink">Chat with any website</h1>
      <p className="mt-2 text-center text-graphite">
        Paste a URL. Semantix reads the page, indexes it, then answers your
        questions from it.
      </p>

      <UrlForm
        className="mt-8"
        onSubmit={handleUrlSubmit}
        busy={isProcessing}
        inputProps={{
          value: url,
          onChange: (e) => setUrl(e.target.value),
          autoFocus: !initialUrl,
        }}
      />

      {/* Stays up after a failure to show the error */}
      {(isProcessing || processingError) && (
        <div className="mt-4">
          <ProcessingTerminal
            currentStep={currentStep}
            error={processingError}
          />
        </div>
      )}
    </div>
  );
}
