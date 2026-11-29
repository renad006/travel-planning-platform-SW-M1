import { cn } from "@/lib/utils";

const STYLES: Record<string, string> = {
  confirmed: "bg-brand-navy text-white",
  completed: "bg-brand-steel text-white",
  active: "bg-brand-steel text-white",
  published: "bg-brand-steel text-white",
  pending: "bg-brand-coffee text-white",
  held: "bg-brand-coffee text-white",
  draft: "bg-brand-tan text-brand-navy",
  cancelled: "bg-brand-maroon text-white",
  canceled: "bg-brand-maroon text-white",
  failed: "bg-brand-maroon text-white",
  suspended: "bg-brand-maroon text-white",
  deactivated: "bg-brand-maroon text-white",
  hidden: "bg-brand-maroon text-white",
};

export function StatusBadge({
  status,
  className,
}: {
  status: string;
  className?: string;
}) {
  const style = STYLES[status.toLowerCase()] ?? "bg-brand-tan text-brand-navy";
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold",
        style,
        className,
      )}
    >
      {status}
    </span>
  );
}