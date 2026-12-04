import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusBadge } from "@/components/ui/status-badge";
import { DateBlock, shortDate } from "@/features/hotels/components/DateBlock";
import { PageTitle } from "@/features/hotels/components/PageTitle";
import { PagedNav } from "@/features/hotels/dashboard/PagedNav";
import { formatPrice } from "@/features/hotels/format";
import { getMine, guestsLabel, roomLabel, STATUS_LABEL, type ReservationGroups } from "@/features/hotels/reservations";
import { badge, outlineButton, redButton, surface } from "@/features/hotels/styles";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "My hotel reservations | Travel Platform" };

const TABS = [
  { key: "upcoming", label: "Upcoming", empty: "You have no upcoming reservations." },
  { key: "past", label: "Past", empty: "You have no past stays yet." },
  { key: "cancelled", label: "Cancelled", empty: "You have no cancelled reservations." },
] as const;
const PAGE_SIZE = 10;

// Dynamic SSR (HTL-20): the signed-in user's own reservations.
export default async function MyReservationsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const raw = await searchParams;
  const tab = TABS.find((t) => t.key === raw.tab) ?? TABS[0];
  const groups = await getMine<ReservationGroups>("/api/hotel-bookings", "/bookings/hotels");
  const all = groups[tab.key];
  // shortcut: the API returns every reservation at once, so pages are cut here (GEN-05)
  const pages = Math.max(1, Math.ceil(all.length / PAGE_SIZE));
  const page = Math.min(Math.max(1, Math.floor(Number(raw.page)) || 1), pages);
  const shown = all.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const href = (key: string) => `/bookings/hotels?tab=${key}`;

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6">
      <PageTitle title="My reservations" subtitle="Your hotel stays, past and upcoming." />

      <nav aria-label="Reservation groups" className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <Link
            key={t.key}
            href={href(t.key)}
            aria-current={t.key === tab.key ? "page" : undefined}
            className={cn(buttonVariants({ size: "lg" }), "h-10 px-5", t.key === tab.key ? redButton : outlineButton)}
          >
            {t.label} ({groups[t.key].length})
          </Link>
        ))}
      </nav>

      {shown.length === 0 ? (
        <EmptyState title={tab.empty} />
      ) : (
        <ul className={`divide-y divide-brand-tan/60 overflow-hidden ${surface}`}>
          {shown.map((booking) => (
            <li key={booking._id}>
              {/* the whole row opens the reservation */}
              <Link
                href={`/bookings/hotels/${booking._id}`}
                className="group grid grid-cols-[4rem_minmax(0,1fr)_auto] items-center gap-4 px-5 py-4 transition outline-none hover:bg-brand-tan/15 focus-visible:bg-brand-tan/25"
              >
                <DateBlock day={booking.checkIn} />
                <div className="grid min-w-0 gap-2 text-sm md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_10rem_6.5rem] md:items-center md:gap-4">
                  <div>
                    <h2 className="text-base font-semibold">{booking.hotelId?.name ?? "Hotel"}</h2>
                    <p>
                      {shortDate(booking.checkIn)} to {shortDate(booking.checkOut)}
                    </p>
                  </div>
                  <div className="text-brand-navy/80">
                    <ul>
                      {booking.rooms.map((room, index) => (
                        <li key={index}>
                          {roomLabel(room)}: {guestsLabel(room)}
                        </li>
                      ))}
                    </ul>
                    <p>{booking.reference ?? "No reference"}</p>
                  </div>
                  {/* side by side on phones, their own columns on desktop */}
                  <div className="flex flex-wrap items-center gap-3 md:contents">
                    <StatusBadge status={STATUS_LABEL[booking.status]} className={`${badge} md:justify-self-start`} />
                    <span className="text-lg font-semibold text-brand-maroon tabular-nums md:text-right">
                      {formatPrice(booking.totalPrice)}
                    </span>
                  </div>
                </div>
                <ArrowRight aria-hidden strokeWidth={3} className="size-6 text-brand-maroon transition group-hover:translate-x-1 motion-reduce:transform-none" />
              </Link>
            </li>
          ))}
        </ul>
      )}

      <PagedNav page={page} limit={PAGE_SIZE} total={all.length} path={href(tab.key)} />
    </main>
  );
}
