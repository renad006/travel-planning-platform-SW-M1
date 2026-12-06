"use client";

import { ErrorState } from "@/components/ui/error-state";

// GEN-16 (Member 1's shared ErrorState)
export default function AirlineDashboardError({ reset }: { error: Error; reset: () => void }) {
  return <ErrorState message="Something went wrong while loading this page." onRetry={reset} />;
}
