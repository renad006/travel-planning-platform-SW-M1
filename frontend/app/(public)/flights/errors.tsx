"use client";

import { Button } from "@/components/ui/button";

// GEN-16: unexpected error (e.g. the backend is down). Invalid searches are shown inside the page instead.
// TODO: replace with Member 1's <ErrorState/> once merged.
export default function FlightsError({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col items-start gap-4 px-4 py-8">
      <h1 className="text-xl font-semibold text-foreground">Something went wrong</h1>
      <p className="text-muted-foreground">We could not load flights right now. Please try again.</p>
      <Button type="button" onClick={reset}>
        Try again
      </Button>
    </main>
  );
}
