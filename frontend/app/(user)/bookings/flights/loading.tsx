import { LoadingState } from "@/components/ui/loading-state";

export default function Loading() {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6">
      <LoadingState label="Loading your bookings..." />
    </main>
  );
}
