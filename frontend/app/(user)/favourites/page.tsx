
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Hotel,
  Map,
  CalendarDays,
  Clock3,
  Star,
  ArrowRight,
} from "lucide-react";
import Image from "next/image";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/components/ui/toast";

import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { LoadingState } from "@/components/ui/loading-state";
import { Pagination } from "@/components/ui/pagination";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

import { getFavourites, removeFavourite } from "@/features/favourites/api";
import type {
  Favourite,
  FavouriteType,
  PaginatedFavourites,
} from "@/features/favourites/types";

import {
  cityName,
  countryName,
  formatDate,
  photoUrl,
} from "@/features/hotels/format";

const PAGE_SIZE = 10;

type FilterType = "all" | FavouriteType;

function formatSavedDate(date: string): string {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Recently saved";
  }

  return `Saved ${new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(parsedDate)}`;
}

function FavouriteCard({
  favourite,
  onRemove,
}: {
  favourite: Favourite;
  onRemove: (favourite: Favourite) => void;
}) {
  const isHotel = favourite.type === "hotel";
  const hotel = favourite.hotel;
  const itinerary = favourite.itinerary;

  if (isHotel && !hotel) return null;
  if (!isHotel && !itinerary) return null;

  return (
    <article className="overflow-hidden rounded-2xl border border-border bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:scale-[1.01] hover:shadow-lg">
      <div className="flex flex-col sm:flex-row">
        {isHotel && hotel?.photo ? (
                  <div className="h-52 w-full shrink-0 overflow-hidden bg-brand-tan/20 sm:h-auto sm:w-56 relative">
            <Image
              src={photoUrl(hotel.photo)}
              alt={hotel.name}
              fill
              className="object-cover transition-transform duration-300 hover:scale-105"
            />
          </div>
        ) : (
          <div className="flex h-40 w-full shrink-0 items-center justify-center bg-brand-tan/20 sm:h-auto sm:w-40">
            {isHotel ? (
              <Hotel
                size={44}
                strokeWidth={1.5}
                className="text-brand-coffee"
                aria-hidden="true"
              />
            ) : (
              <Map
                size={44}
                strokeWidth={1.5}
                className="text-brand-coffee"
                aria-hidden="true"
              />
            )}
          </div>
        )}

        <div className="flex min-w-0 flex-1 flex-col justify-between p-5">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-brand-tan/30 px-3 py-1 text-xs font-semibold text-brand-navy">
                {isHotel ? "Hotel" : "Itinerary"}
              </span>

              <span className="text-xs text-muted-foreground">
                {formatSavedDate(favourite.savedAt)}
              </span>
            </div>

            {isHotel && hotel ? (
              <>
                <h2 className="mt-3 text-xl font-semibold text-brand-navy">
                  {hotel.name}
                </h2>

                <p className="mt-1 text-sm text-muted-foreground">
                  {hotel.address}
                </p>

                <p className="mt-1 text-sm text-muted-foreground">
                  {cityName(hotel.cityId)}, {countryName(hotel.countryCode)}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-brand-coffee">
                  {hotel.starClass !== null && (
                    <span className="inline-flex items-center gap-1">
                      <Star
                        size={15}
                        className="fill-current"
                        aria-hidden="true"
                      />
                      {hotel.starClass}-star hotel
                    </span>
                  )}

                  {hotel.avgRating !== null && (
                    <span className="inline-flex items-center gap-1">
                      <Star
                        size={15}
                        className="fill-current"
                        aria-hidden="true"
                      />
                      {hotel.avgRating.toFixed(1)} ({hotel.ratingCount}{" "}
                      {hotel.ratingCount === 1 ? "review" : "reviews"})
                    </span>
                  )}
                </div>
              </>
            ) : itinerary ? (
              <>
                <h2 className="mt-3 text-xl font-semibold text-brand-navy">
                  {itinerary.title}
                </h2>

                <p className="mt-2 text-sm text-muted-foreground">
                  {itinerary.countries.length > 0
                    ? itinerary.countries.join(", ")
                    : "No destination information available"}
                </p>

                <div className="mt-3 flex flex-wrap gap-4 text-sm text-brand-coffee">
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays size={15} aria-hidden="true" />
                    {formatDate(itinerary.startDate)}
                  </span>

                  <span className="inline-flex items-center gap-1.5">
                    <Clock3 size={15} aria-hidden="true" />
                    {itinerary.daysCount}{" "}
                    {itinerary.daysCount === 1 ? "day" : "days"}
                  </span>
                </div>
              </>
            ) : null}
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            {isHotel && hotel ? (
              <Link
                href={`/hotels/${hotel.id}`}
                className="inline-flex items-center gap-1 text-sm font-semibold text-brand-maroon underline-offset-4 transition-all duration-200 hover:scale-105 hover:text-brand-coffee hover:underline"
              >
                View hotel
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            ) : (
              <span className="text-sm text-muted-foreground">
                Saved itinerary
              </span>
            )}

            <button
              type="button"
              onClick={() => onRemove(favourite)}
              className="rounded-full border border-brand-maroon/40 px-4 py-2 text-sm font-semibold text-brand-maroon transition-all duration-200 hover:scale-105 hover:bg-brand-maroon hover:text-white active:scale-95"
            >
              Remove
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

export default function FavouritesPage() {
  const { user, role, loading: authLoading } = useAuth();
  const toast = useToast();

  const [filter, setFilter] = useState<FilterType>("all");
  const [page, setPage] = useState(1);

  const [data, setData] = useState<PaginatedFavourites | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const [selectedFavourite, setSelectedFavourite] =
    useState<Favourite | null>(null);
  const [removing, setRemoving] = useState(false);

  const loadFavourites = useCallback(async () => {
    setLoading(true);
    setError(false);

    try {
      const response = await getFavourites({
        page,
        limit: PAGE_SIZE,
        ...(filter === "all" ? {} : { type: filter }),
      });

      setData(response);
    } catch {
      setError(true);
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [page, filter]);

    useEffect(() => {
    if (authLoading || !user || role !== "user") return;
    
    const timer = setTimeout(() => {
      loadFavourites();
    }, 0);

    return () => clearTimeout(timer);
  }, [authLoading, user, role, loadFavourites, refreshKey]);

  function handleFilterChange(newFilter: FilterType) {
    setFilter(newFilter);
    setPage(1);
    setData(null);
  }

  async function handleRemove() {
    if (!selectedFavourite) return;

    setRemoving(true);

    try {
      await removeFavourite(selectedFavourite.favouriteId);

      toast.success("Favourite removed successfully.");
      setSelectedFavourite(null);

      if (data?.items.length === 1 && page > 1) {
        setPage((currentPage) => currentPage - 1);
      } else {
        setRefreshKey((current) => current + 1);
      }
    } catch {
      toast.error("Could not remove this favourite. Please try again.");
    } finally {
      setRemoving(false);
    }
  }

  const exploreButtonClass =
    "inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3 font-semibold shadow-sm transition-all duration-200 hover:-translate-y-1 hover:scale-105 hover:shadow-lg active:scale-95";

  if (authLoading) {
    return <LoadingState label="Loading your account..." />;
  }

  if (!user || role !== "user") {
    return (
      <main className="mx-auto max-w-5xl px-4 py-12">
        <EmptyState
          title="Your favourites are for registered users"
          description="Please sign in with a user account to view and manage your saved hotels and itineraries."
          action={
            <Link
              href="/login"
              className={`${exploreButtonClass} bg-brand-maroon text-white hover:bg-brand-navy`}
            >
              Sign in
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
          }
        />
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 animate-in fade-in duration-500">
        <p className="text-sm font-semibold uppercase tracking-wider text-brand-maroon">
          Your saved places and plans
        </p>

        <h1 className="mt-2 text-3xl font-bold text-brand-navy transition-colors duration-200 hover:text-brand-maroon sm:text-4xl">
          My Favourites
        </h1>

        <p className="mt-2 max-w-2xl text-muted-foreground">
          Keep track of the hotels and itineraries you love. Your saved items
          will be waiting for you here.
        </p>
      </div>

      <div className="mb-7 flex flex-wrap gap-2">
        {(
          [
            { value: "all", label: "All" },
            { value: "hotel", label: "Hotels" },
            { value: "itinerary", label: "Itineraries" },
          ] as const
        ).map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => handleFilterChange(option.value)}
            aria-pressed={filter === option.value}
            className={`rounded-full border px-5 py-2 text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5 hover:scale-105 active:scale-95 ${
              filter === option.value
                ? "border-brand-maroon bg-brand-maroon text-white shadow-md"
                : "border-brand-tan bg-white text-brand-navy hover:bg-brand-tan/20 hover:shadow-sm"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingState label="Loading your favourites..." />
      ) : error ? (
        <ErrorState
          message="We couldn't load your favourites. Please try again."
          onRetry={() => setRefreshKey((current) => current + 1)}
        />
      ) : !data || data.items.length === 0 ? (
        <EmptyState
          title={
            filter === "all"
              ? "You haven't saved anything yet"
              : filter === "hotel"
                ? "No saved hotels yet"
                : "No saved itineraries yet"
          }
          description={
            filter === "all"
              ? "When you save a hotel or public itinerary, it will appear here."
              : filter === "hotel"
                ? "Save hotels you like and they will appear here."
                : "Save public itineraries you like and they will appear here."
          }
          action={
            <div className="flex flex-wrap justify-center gap-3">
              {(filter === "all" || filter === "hotel") && (
                <Link
                  href="/hotels"
               className={`${exploreButtonClass} bg-brand-steel text-white hover:bg-brand-navy`}
                >
                  <Hotel size={19} aria-hidden="true" />
                  Explore Hotels
                  <ArrowRight size={17} aria-hidden="true" />
                </Link>
              )}

              {(filter === "all" || filter === "itinerary") && (
                <Link
                  href="/itineraries"
                  className={`${exploreButtonClass} bg-brand-tan text-brand-navy hover:bg-brand-coffee hover:text-white`}
                >
                  <Map size={19} aria-hidden="true" />
                  Explore Itineraries
                  <ArrowRight size={17} aria-hidden="true" />
                </Link>
              )}
            </div>
          }
        />
      ) : (
        <>
          <div className="mb-4 flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              {data.total} {data.total === 1 ? "favourite" : "favourites"}
            </p>
          </div>

          <div className="flex flex-col gap-5">
            {data.items.map((favourite) => (
              <FavouriteCard
                key={favourite.favouriteId}
                favourite={favourite}
                onRemove={setSelectedFavourite}
              />
            ))}
          </div>

          <Pagination
            page={data.page}
            limit={data.limit}
            total={data.total}
            onPageChange={setPage}
          />
        </>
      )}

      <ConfirmDialog
        open={selectedFavourite !== null}
        title="Remove from favourites?"
        description="This item will be removed from your saved favourites. You can add it again later."
        confirmLabel="Remove"
        cancelLabel="Keep it"
        loading={removing}
        onConfirm={handleRemove}
        onCancel={() => {
          if (!removing) setSelectedFavourite(null);
        }}
      />
    </main>
  );
}
