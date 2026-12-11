import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

/** A native select with a bold, clearly visible arrow instead of the browser's thin one. */
export function SelectBox({ className, ...props }: React.ComponentProps<"select">) {
  return (
    <span className="relative block">
      <select {...props} className={cn(className, "appearance-none pr-9")} />
      <ChevronDown
        aria-hidden
        strokeWidth={3}
        className="pointer-events-none absolute top-1/2 right-2.5 size-5 -translate-y-1/2 text-brand-maroon"
      />
    </span>
  );
}
