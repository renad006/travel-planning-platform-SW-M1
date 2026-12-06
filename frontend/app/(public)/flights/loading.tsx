import { LoadingState } from "@/components/ui/loading-state";

// GEN-16: shown while the server fetches flights (Member 1's shared LoadingState).
export default function Loading() {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8">
      <LoadingState label="Loading flights..." />
    </main>
  );
}
