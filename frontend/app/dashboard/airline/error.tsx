"use client";

import { Button } from "@/components/ui/button";

// GEN-16. TODO: replace with Member 1's <ErrorState/> once merged.
export default function AirlineDashboardError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="flex flex-col items-start gap-3">
      <p className="font-medium text-foreground">Something went wrong while loading this page.</p>
      <Button type="button" onClick={reset}>
        Try again
      </Button>
    </div>
  );
}
