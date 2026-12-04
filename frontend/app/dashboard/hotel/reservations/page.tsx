import type { Metadata } from "next";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { StatusBadge } from "@/components/ui/status-badge";
import { DashboardShell } from "@/features/hotels/dashboard/DashboardShell";
import { loadMyHotel } from "@/features/hotels/dashboard/load-my-hotel";
import { PagedNav } from "@/features/hotels/dashboard/PagedNav";
import { formatDate, formatPrice } from "@/features/hotels/format";
import { getMine, guestsLabel, roomLabel, STATUS_LABEL, type HotelReservation } from "@/features/hotels/reservations";
import { sectionHeading, surface } from "@/features/hotels/styles";
import type { Paginated } from "@/lib/types";

export const metadata: Metadata = { title: "Reservations | Hotel dashboard", robots: { index: false } };

const PATH = "/dashboard/hotel/reservations";

// Dynamic SSR: reservations of the moderator's own hotel (HTL-22).
export default async function HotelReservationsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const page = Math.max(1, Math.floor(Number((await searchParams).page)) || 1);
  const mine = await loadMyHotel(PATH);
  if ("problem" in mine) return <ErrorState message={mine.problem} />;
  const list = await getMine<Paginated<HotelReservation>>(
    `/api/hotels/${mine.hotel._id}/reservations?page=${page}`,
    PATH,
  );

  return (
    <DashboardShell hotelName={mine.hotel.name}>
      <section className="flex flex-col gap-4">
        <h2 className={sectionHeading}>Reservations ({list.total})</h2>
        {list.items.length === 0 ? (
          <EmptyState title={list.total === 0 ? "No reservations yet" : "Nothing on this page"} />
        ) : (
          <ul className="flex flex-col gap-3">
            {list.items.map((booking) => (
              <li key={booking._id} className={`flex flex-col gap-2 p-5 ${surface}`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">{booking.userId?.name ?? "Deleted user"}</p>
                    <p className="text-sm break-all text-brand-navy/70">{booking.userId?.email}</p>
                  </div>
                  <StatusBadge status={STATUS_LABEL[booking.status]} />
                </div>
                <p className="text-sm">
                  {formatDate(booking.checkIn)} to {formatDate(booking.checkOut)}
                </p>
                <ul className="text-sm text-brand-navy/70">
                  {booking.rooms.map((room, index) => (
                    <li key={index}>
                      {roomLabel(room)}: {guestsLabel(room)}
                    </li>
                  ))}
                </ul>
                <p className="flex flex-wrap justify-between gap-3 border-t pt-2 text-sm">
                  <span>Reference {booking.reference ?? "not issued"}</span>
                  <span className="font-semibold text-brand-maroon">{formatPrice(booking.totalPrice)}</span>
                </p>
              </li>
            ))}
          </ul>
        )}
        <PagedNav page={list.page} limit={list.limit} total={list.total} path={PATH} />
      </section>
    </DashboardShell>
  );
}
