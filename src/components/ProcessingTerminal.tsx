import { AlertCircle, Loader2 } from "lucide-react";

export default function ProcessingTerminal({ error }: { error: string }) {
  return (
    <div className="card p-4 animate-in fade-in duration-300" role="status">
      {error ? (
        <div className="flex items-start gap-2.5 text-sm text-error">
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p>{error}</p>
        </div>
      ) : (
        <div className="flex items-center gap-2.5 text-sm text-ink">
          <Loader2 className="size-4 shrink-0 animate-spin" aria-hidden="true" />
          <span>Reading, embedding, and indexing the website…</span>
        </div>
      )}
    </div>
  );
}
