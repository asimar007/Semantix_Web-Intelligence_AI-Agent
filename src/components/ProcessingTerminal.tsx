import { Check, Loader2, AlertCircle } from "lucide-react";

const processSteps = [
  "Initializing scraper",
  "Connecting to website",
  "Fetching content",
  "Processing data",
  "Generating embeddings",
  "Storing vectors",
  "Ready to chat",
];

export default function ProcessingTerminal({
  currentStep,
  error,
}: {
  currentStep: number;
  error: string;
}) {
  return (
    <div className="card p-4 animate-in fade-in duration-300" role="status">
      <p className="mb-3 text-xs text-graphite">Processing</p>

      <ol className="space-y-2">
        {processSteps.map((step, index) => {
          const isCompleted = index < currentStep;
          const isCurrent = index === currentStep;

          return (
            <li key={step} className="flex items-center gap-3 text-sm">
              <span className="flex size-4 shrink-0 items-center justify-center">
                {isCompleted && <Check className="size-4 text-graphite" />}
                {isCurrent && !error && (
                  <Loader2 className="size-4 animate-spin text-ink" />
                )}
                {isCurrent && error && (
                  <AlertCircle className="size-4 text-error" />
                )}
                {index > currentStep && (
                  <span className="size-1.5 rounded-full bg-warm-mist" />
                )}
              </span>
              <span
                className={
                  isCompleted
                    ? "text-graphite"
                    : isCurrent
                      ? error
                        ? "text-error"
                        : "text-ink"
                      : "text-ash"
                }
              >
                {step}
              </span>
            </li>
          );
        })}
      </ol>

      {error && (
        <p className="mt-4 rounded-xl bg-error/5 px-3 py-2 text-sm text-error">
          {error}
        </p>
      )}
    </div>
  );
}
