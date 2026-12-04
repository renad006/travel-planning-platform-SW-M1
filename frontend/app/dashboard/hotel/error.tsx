"use client";

import { ErrorState } from "@/components/ui/error-state";

export default function Error({ retry }: { error: unknown; retry: () => void }) {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-12">
      <ErrorState message="We could not load your hotel dashboard." onRetry={() => retry()} />
    </div>
  );
}
