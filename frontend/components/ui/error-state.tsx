"use client";

export function ErrorState({
  message = "Something went wrong.",
  onRetry,
}: {
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-2xl border border-brand-maroon/30 bg-brand-maroon/5 px-6 py-12 text-center"
    >
      <p className="font-semibold text-brand-maroon">Error</p>
      <p className="mt-1 max-w-sm text-sm text-foreground">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 rounded-full bg-brand-maroon px-5 py-2 text-sm font-semibold text-white transition hover:opacity-90"
        >
          Try again
        </button>
      )}
    </div>
  );
}