import { serverGet } from "@/lib/api.server";
import { PublicItineraryDetails } from "@/features/itineraries/api";
import { notFound } from "next/navigation";
import { ApiError } from "@/lib/api";
import { CloneButton } from "@/features/itineraries/components/CloneButton";
import { formatDate, formatMoney } from "@/lib/format";
import { MapPin, Calendar, Wallet, Activity as ActivityIcon } from "lucide-react";
import ReportButton from "@/features/blog/components/ReportButton";
import { AdminModerationButtons } from "@/features/admin/components/AdminModerationButtons";
import { FavouriteButton } from "@/features/favourites/components/FavouriteButton";

export const revalidate = 60; // ISR: Revalidate every 60 seconds

type ItineraryView = PublicItineraryDetails & { isHidden?: boolean };

async function loadItinerary(id: string): Promise<ItineraryView> {
  try {
    // Normal visitors: cached public page (no cookie)
    return await serverGet<ItineraryView>(`/api/shared-itineraries/${id}`, { auth: false });
  } catch (error) {
    if (!(error instanceof ApiError) || error.statusCode !== 404) throw error;
  }
  // A hidden itinerary is still visible to its author and admins (GEN-10),
  // so try once more with the login cookie. Guests get a 404 again.
  return serverGet<ItineraryView>(`/api/shared-itineraries/${id}`);
}

export default async function PublicItineraryDetailPage(props: {
  params: Promise<{ id: string }>;
}) {
  const params = await props.params;

  let itinerary: ItineraryView;
  try {
    itinerary = await loadItinerary(params.id);
  } catch {
    return notFound();
  }

  return (
    <div className="container mx-auto py-10 px-4 max-w-4xl">
      {itinerary.isHidden && (
        <div className="mb-4 rounded-xl border border-brand-maroon/40 bg-brand-maroon/10 px-4 py-3 text-sm font-medium text-brand-maroon">
          This itinerary is hidden from the public. Only its author and admins can see it.
        </div>
      )}

      {/* Header */}
      <div className="bg-card p-8 rounded-2xl border border-border shadow-sm mb-8">
        <h1 className="text-4xl font-bold text-foreground mb-2">{itinerary.title}</h1>
        <p className="text-lg text-muted-foreground mb-4">
          Planned by {itinerary.authorName || "a fellow traveler"}
        </p>
        <div className="flex flex-wrap gap-4 text-sm mb-6">
          <span className="flex items-center gap-1"><MapPin className="h-4 w-4" /> {itinerary.countries.join(", ")}</span>
          <span className="flex items-center gap-1"><Calendar className="h-4 w-4" /> Starts {formatDate(itinerary.startDate)}</span>
          <span className="flex items-center gap-1"><ActivityIcon className="h-4 w-4" /> {itinerary.daysCount} Days</span>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-4 mt-6">
          <CloneButton itineraryId={itinerary.id} />

          <FavouriteButton type="itinerary" targetId={itinerary.id} />

          <ReportButton targetType="itinerary" targetId={itinerary.id} />

          {/* ADMIN BUTTONS */}
          <AdminModerationButtons targetType="itinerary" targetId={itinerary.id} redirectOnDelete="/explore" />
        </div>
      </div>

      {/* Days Timeline */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold">Itinerary Plan</h2>

        {itinerary.days.map((day, index) => (
          // Added fallback to 'index' if the backend strips the _id
          <div key={day._id || index} className="bg-card border border-border rounded-xl p-6 shadow-sm">
            <div className="flex justify-between items-start border-b pb-4 mb-4">
              <div>
                <h3 className="text-xl font-bold flex items-center gap-2">
                  <span className="bg-brand-maroon text-white text-xs px-2 py-1 rounded-full">Day {day.dayNumber}</span>
                  {day.city}
                </h3>
                <p className="text-sm text-muted-foreground mt-1">{formatDate(day.date)}</p>
              </div>
              {day.groupBudgetSubtotal && day.groupBudgetSubtotal.total && Object.keys(day.groupBudgetSubtotal.total).length > 0 && (
                <div className="text-right">
                   <p className="text-xs font-semibold text-muted-foreground uppercase flex items-center gap-1 justify-end"><Wallet className="h-3 w-3" /> Est. Cost</p>
                   <p className="font-bold text-brand-maroon">
                     {Object.entries(day.groupBudgetSubtotal.total)
                       .filter(([, amt]) => typeof amt === 'number')
                       .map(([curr, amt]) => formatMoney(amt as number, curr))
                       .join(" + ")}
                   </p>
                </div>
              )}
            </div>

            {/* Activities */}
            <div className="space-y-3">
              <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Activities</h4>
              {day.activities.length === 0 ? (
                <p className="text-sm italic text-muted-foreground">Free day / No specific activities.</p>
              ) : (
                day.activities.map((act, actIndex) => (
                  // Added fallback to 'actIndex' if the backend strips the _id
                  <div key={act._id || actIndex} className="flex gap-4 rounded-lg bg-muted/30 p-3">
                    {act.images?.[0] && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={act.images[0]} alt={act.name} className="h-16 w-16 rounded-md object-cover shrink-0" />
                    )}
                    <div>
                      <p className="font-semibold">{act.name}</p>
                      {act.time && <p className="text-xs text-brand-maroon">at {act.time}</p>}
                      {act.description && <p className="text-sm text-muted-foreground mt-1">{act.description}</p>}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}