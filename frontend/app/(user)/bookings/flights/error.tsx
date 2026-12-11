"use client";

import { ErrorState } from "@/components/ui/error-state";

// retry() also re-runs the server fetch.
export default function Error({ retry }: { error: Error; retry: () => void }) {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6">
      <ErrorState message="We could not load your flight bookings. Check your connection and try again." onRetry={retry} />
    </main>
  );
}
