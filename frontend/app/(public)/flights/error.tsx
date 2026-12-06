"use client";

import { ErrorState } from "@/components/ui/error-state";

// GEN-16: unexpected error (e.g. the backend is down). Invalid searches are shown inside the page instead.
export default function FlightsError({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8">
      <ErrorState message="We could not load flights right now. Please try again." onRetry={reset} />
    </main>
  );
}
