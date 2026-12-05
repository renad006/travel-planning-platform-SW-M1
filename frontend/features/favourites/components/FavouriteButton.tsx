
"use client";

import { useEffect, useState } from "react";
//import Link from "next/link";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/components/ui/toast";
import { addFavourite, getFavourites, removeFavourite } from "../api";
import type { FavouriteType } from "../types";
import { Bookmark } from "lucide-react";

interface FavouriteButtonProps {
  type: FavouriteType;
  targetId: string;
}

export function FavouriteButton({
  type,
  targetId,
}: FavouriteButtonProps) {
  const { user, role, loading: authLoading } = useAuth();
  const toast = useToast();

  const [favouriteId, setFavouriteId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    if (authLoading) return;

       if (!user || role !== "user") {
      const timer = setTimeout(() => setChecking(false), 0);
      return () => clearTimeout(timer);
    }

    let active = true;

    async function checkFavourite() {
      try {
        const response = await getFavourites({
          type,
          page: 1,
          limit: 100,
        });

        if (!active) return;

        const existing = response.items.find(
          (item) =>
            item.type === type &&
            (type === "hotel"
              ? item.hotel?.id === targetId
              : item.itinerary?.id === targetId),
        );

        setFavouriteId(existing?.favouriteId ?? null);
      } catch {
        if (active) {
          toast.error("Could not check your favourites.");
        }
      } finally {
        if (active) setChecking(false);
      }
    }

    checkFavourite();

    return () => {
      active = false;
    };
  }, [authLoading, user, role, type, targetId, toast]);

  if (authLoading || !user || role !== "user") {
    if (authLoading || !user) return null;

    return null;
  }

  async function handleToggle() {
    setLoading(true);

    try {
      if (favouriteId) {
        await removeFavourite(favouriteId);
        setFavouriteId(null);
        toast.success("Removed from your favourites.");
      } else {
        await addFavourite(type, targetId);

        const response = await getFavourites({
          type,
          page: 1,
          limit: 100,
        });

        const added = response.items.find(
          (item) =>
            item.type === type &&
            (type === "hotel"
              ? item.hotel?.id === targetId
              : item.itinerary?.id === targetId),
        );

        setFavouriteId(added?.favouriteId ?? null);
        toast.success("Added to your favourites.");
      }
    } catch {
      toast.error(
        favouriteId
          ? "Could not remove this favourite. Please try again."
          : "Could not add this favourite. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={loading || checking}
      aria-label={
        favouriteId ? "Remove from favourites" : "Add to favourites"
      }
      aria-pressed={Boolean(favouriteId)}
      className="inline-flex items-center gap-2 rounded-lg border border-brand-tan bg-white px-4 py-2.5 font-medium text-brand-navy transition hover:bg-muted disabled:cursor-not-allowed disabled:opacity-60"
    >
    <Bookmark
  size={18}
  strokeWidth={2}
  fill={favouriteId ? "currentColor" : "none"}
  aria-hidden="true"
/>
      {checking
        ? "Checking..."
        : loading
          ? "Please wait..."
          : favouriteId
            ? "Saved to favourites"
            : "Add to favourites"}
    </button>
  );
}
