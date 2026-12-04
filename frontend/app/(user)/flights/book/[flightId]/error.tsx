"use client";

import { ErrorState } from "@/components/ui/error-state";

// retry() re-renders the server part too, so the flight is fetched again.
export default function Error({ retry }: { error: Error; retry: () => void }) {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
      <ErrorState message="We could not load this flight. Check your connection and try again." onRetry={retry} />
    </main>
  );
}
