import { ArrowRight, Globe, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// The hero URL field. Home uses it as a plain GET form to /playground?url=;
// the playground passes onSubmit and controls the input.
export default function UrlForm({
  busy = false,
  inputProps,
  className,
  ...form
}: React.ComponentProps<"form"> & {
  busy?: boolean;
  inputProps?: React.ComponentProps<"input">;
}) {
  return (
    <form
      {...form}
      className={cn("search-field flex items-center gap-2 py-2 pr-2 pl-4", className)}
    >
      <Globe className="size-4 shrink-0 text-graphite" aria-hidden="true" />
      <input
        name="url"
        type="url"
        required
        placeholder="Paste any website URL…"
        aria-label="Website URL to analyze"
        disabled={busy}
        className="min-w-0 flex-1 bg-transparent py-2 text-base text-ink outline-none placeholder:text-graphite disabled:opacity-60"
        {...inputProps}
      />
      <Button type="submit" size="icon" disabled={busy} aria-label="Start chat">
        {busy ? <Loader2 className="animate-spin" /> : <ArrowRight />}
      </Button>
    </form>
  );
}
