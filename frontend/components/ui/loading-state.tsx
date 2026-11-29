export function LoadingState({ label = "Loading..." }: { label?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center gap-3 py-14"
    >
      <div className="h-9 w-9 animate-spin rounded-full border-4 border-brand-tan border-t-brand-maroon" />
      <p className="text-sm text-muted-foreground">{label}</p>
    </div>
  );
}