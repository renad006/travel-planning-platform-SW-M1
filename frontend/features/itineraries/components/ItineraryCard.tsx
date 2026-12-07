import Link from "next/link";
import { formatDate } from "@/lib/format";
import { Itinerary } from "../api";
import { DeleteItineraryButton } from "./DeleteItineraryButton";

export function ItineraryCard({
  itinerary,
  showDelete = false,
  variant = "owner",
}: {
  itinerary: Itinerary;
  showDelete?: boolean;
  /** "owner" = my itinerary (visibility + Edit). "public" = read-only card for other people (ITN-21). */
  variant?: "owner" | "public";
}) {
  const isOwner = variant === "owner";
  const days = `${itinerary.daysCount} ${itinerary.daysCount === 1 ? "day" : "days"}`;

  return (
    <div className="flex flex-col gap-2 rounded-lg border border-border bg-card p-4 shadow-sm text-card-foreground transition hover:shadow-md">
      <div className="flex justify-between items-start">
        <h3 className="min-w-0 font-semibold text-lg line-clamp-1 [overflow-wrap:anywhere]">
          {itinerary.title}
        </h3>
        {isOwner && (
          <span className="text-xs rounded-full bg-brand-tan/30 px-2 py-1 capitalize whitespace-nowrap ml-2 shrink-0">
            {itinerary.visibility}
          </span>
        )}
      </div>

      <p className="text-sm text-muted-foreground line-clamp-1">
        {itinerary.countries.join(", ")}
      </p>

      <div className="flex justify-between items-center text-sm mt-4 pt-4 border-t border-border/50">
        <span className="text-muted-foreground">
          {formatDate(itinerary.startDate)} • {days}
        </span>
        {isOwner ? (
          <div className="flex items-center gap-2">
            <Link
              href={`/itineraries/${itinerary.id}/edit`}
              className="text-brand-maroon font-semibold hover:underline"
            >
              Edit &rarr;
            </Link>
            {showDelete && <DeleteItineraryButton id={itinerary.id} />}
          </div>
        ) : (
          <span className="text-brand-maroon font-semibold">View &rarr;</span>
        )}
      </div>
    </div>
  );
}