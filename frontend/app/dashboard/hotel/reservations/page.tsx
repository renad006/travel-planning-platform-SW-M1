import type { Metadata } from "next";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { StatusBadge } from "@/components/ui/status-badge";
import { DateBlock, shortDate } from "@/features/hotels/components/DateBlock";
import { DashboardShell } from "@/features/hotels/dashboard/DashboardShell";
import { loadMyHotel } from "@/features/hotels/dashboard/load-my-hotel";
import { PagedNav } from "@/features/hotels/dashboard/PagedNav";
import { formatPrice } from "@/features/hotels/format";
import { getMine, guestsLabel, roomLabel, STATUS_LABEL, type HotelReservation } from "@/features/hotels/reservations";
import { badge, surface } from "@/features/hotels/styles";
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
    <DashboardShell
      hotel={mine.hotel}
      title="Reservations"
      description={`${list.total} ${list.total === 1 ? "reservation" : "reservations"} at your hotel, latest check-in first.`}
    >
      {list.items.length === 0 ? (
        <EmptyState title={list.total === 0 ? "No reservations yet" : "Nothing on this page"} />
      ) : (
        <ul className={`divide-y overflow-hidden ${surface}`}>
          {list.items.map((booking) => (
            <li key={booking._id} className="grid grid-cols-[4rem_minmax(0,1fr)] items-center gap-4 px-5 py-4">
              <DateBlock day={booking.checkIn} />
              <div className="grid min-w-0 gap-2 text-sm md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_10rem_6.5rem] md:items-center md:gap-4">
                <div className="min-w-0">
                  <p className="text-base font-semibold">{booking.userId?.name ?? "Deleted user"}</p>
                  <p className="truncate text-brand-navy/80">{booking.userId?.email}</p>
                </div>
                <div>
                  <p className="font-medium">
                    {shortDate(booking.checkIn)} to {shortDate(booking.checkOut)}
                  </p>
                  <ul className="text-brand-navy/80">
                    {booking.rooms.map((room, index) => (
                      <li key={index}>
                        {roomLabel(room)}: {guestsLabel(room)}
                      </li>
                    ))}
                  </ul>
                  <p className="text-brand-navy/80">{booking.reference ?? "No reference"}</p>
                </div>
                <div className="flex flex-wrap items-center gap-3 md:contents">
                  <StatusBadge status={STATUS_LABEL[booking.status]} className={`${badge} md:justify-self-start`} />
                  <p className="text-lg font-semibold text-brand-maroon tabular-nums md:text-right">
                    {formatPrice(booking.totalPrice)}
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
      <PagedNav page={list.page} limit={list.limit} total={list.total} path={PATH} />
    </DashboardShell>
  );
}
