import Link from "next/link";
import { formatDate } from "@/lib/format";
import { Itinerary } from "../api";
import { DeleteItineraryButton } from "./DeleteItineraryButton";

export function ItineraryCard({ 
  itinerary, 
  showDelete = false,
  variant = "owner" 
}: { 
  itinerary: Itinerary; 
  showDelete?: boolean;
  variant?: "owner" | "public";
}) {
  return (
    <div className="flex flex-col gap-2 rounded-lg border border-border bg-card p-4 shadow-sm text-card-foreground transition hover:shadow-md">
      <div className="flex justify-between items-start">
        <h3 className="font-semibold text-lg line-clamp-1">{itinerary.title}</h3>
        <span className="text-xs rounded-full bg-brand-tan/30 px-2 py-1 capitalize whitespace-nowrap ml-2">
          {itinerary.visibility}
        </span>
      </div>
      
      <p className="text-sm text-muted-foreground line-clamp-1">
        {itinerary.countries.join(", ")}
      </p>
      
      <div className="flex justify-between items-center text-sm mt-4 pt-4 border-t border-border/50">
        <span className="text-muted-foreground">
          {formatDate(itinerary.startDate)} • {itinerary.daysCount} days
        </span>
        <div className="flex items-center gap-2">
          {variant === "owner" ? (
            <Link 
              href={`/itineraries/${itinerary.id}/edit`} 
              className="text-brand-maroon font-semibold hover:underline"
            >
              Edit &rarr;
            </Link>
          ) : (
            <Link 
              href={`/explore/${itinerary.id}`} 
              className="text-brand-maroon font-semibold hover:underline"
            >
              View &rarr;
            </Link>
          )}
          {showDelete && <DeleteItineraryButton id={itinerary.id} />}
        </div>
      </div>
    </div>
  );
}