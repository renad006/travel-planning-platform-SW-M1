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
    <div className="group flex flex-col gap-2 rounded-lg border-2 border-brand-coffee/40 bg-background p-5 shadow-sm text-brand-navy transition-all duration-200 hover:shadow-lg hover:border-brand-coffee hover:-translate-y-1">
      <div className="flex justify-between items-start">
        <h3 className="font-bold text-lg line-clamp-1 group-hover:text-brand-maroon transition-colors">
          {itinerary.title}
        </h3>
        <span className="text-xs rounded-full bg-brand-tan/40 text-brand-navy font-semibold px-2 py-1 capitalize whitespace-nowrap ml-2">
          {itinerary.visibility}
        </span>
      </div>
      
      <p className="text-sm text-brand-steel line-clamp-1">
        {itinerary.countries.join(", ")}
      </p>
      
      <div className="flex justify-between items-center text-sm mt-4 pt-4 border-t border-brand-steel/20">
        <span className="text-brand-steel font-medium">
          {formatDate(itinerary.startDate)} • {itinerary.daysCount} days
        </span>
        <div className="flex items-center gap-2">
          {variant === "owner" ? (
            <Link 
              href={`/itineraries/${itinerary.id}/edit`} 
              className="group/link flex items-center gap-1 text-brand-navy font-semibold hover:text-brand-maroon transition-colors"
            >
              Edit 
              <span className="transition-transform duration-200 group-hover/link:translate-x-1">
                →
              </span>
            </Link>
          ) : (
            <Link 
              href={`/explore/${itinerary.id}`} 
              className="group/link flex items-center gap-1 text-brand-navy font-semibold hover:text-brand-maroon transition-colors"
            >
              View 
              <span className="transition-transform duration-200 group-hover/link:translate-x-1">
                →
              </span>
            </Link>
          )}
          {showDelete && <DeleteItineraryButton id={itinerary.id} />}
        </div>
      </div>
    </div>
  );
}