"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { cloneItinerary } from "../api";
import { Copy, Loader2 } from "lucide-react";

export function CloneButton({ itineraryId }: { itineraryId: string }) {
  const { user } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleClone = async () => {
    if (!user) {
      // Redirect to login, then come back here
      router.push(`/login?returnTo=/explore/${itineraryId}`);
      return;
    }

    setLoading(true);
    try {
      const cloned = await cloneItinerary(itineraryId);
      alert("Itinerary cloned successfully! It is now in your private itineraries.");
      router.push(`/itineraries/${cloned.id}/edit`);
    } catch {
      alert("Failed to clone itinerary.");
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleClone}
      disabled={loading}
      className="inline-flex items-center justify-center rounded-full bg-brand-maroon px-6 py-2 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-50 gap-2"
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Copy className="h-4 w-4" />}
      {loading ? "Cloning..." : "Clone Itinerary"}
    </button>
  );
}