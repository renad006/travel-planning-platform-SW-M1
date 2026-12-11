import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState } from "@/components/ui/empty-state";
import { formatMoney } from "@/lib/format";
import { cn } from "@/lib/utils";
import { BookingsPagination } from "@/features/flight-bookings/components/BookingsPagination";
import { BookingStatusBadge } from "@/features/flight-bookings/components/BookingStatusBadge";
import { passengerCounts, routeLabel, segmentTime } from "@/features/flight-bookings/format";
import { listMyFlightBookings } from "@/features/flight-bookings/server";
import { card, primaryButton, secondaryButton } from "@/features/flight-bookings/styles";
import type { BookingGroup, FlightBooking } from "@/features/flight-bookings/types";

// Dynamic SSR: the signed-in user's own bookings, always fresh.
export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "My flight bookings | Travel Platform", robots: { index: false } };

const TABS: { key: BookingGroup; label: string; empty: string; hint: string }[] = [
  {
    key: "upcoming",
    label: "Upcoming",
    empty: "No upcoming flights",
    hint: "Trips you book appear here, including bookings still waiting for payment.",
  },
  { key: "past", label: "Past", empty: "No past flights yet", hint: "Completed trips appear here after you fly." },
  {
    key: "cancelled",
    label: "Cancelled",
    empty: "No cancelled bookings",
    hint: "Cancelled bookings and expired holds appear here.",
  },
];
const PAGE_SIZE = 10;

function BookingRow({ booking }: { booking: FlightBooking }) {
  const out = booking.segments[0];
  return (
    <li className={`${card} flex flex-col gap-3`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-brand-steel">
            {booking.reference ? `Ref ${booking.reference}` : "Reference issued after payment"}
          </p>
          <h2 className="mt-1 text-lg font-semibold tracking-tight text-foreground">{routeLabel(booking.segments)}</h2>
          <p className="text-sm text-muted-foreground">
            {booking.segments.map((s) => s.flightNumber).join(" + ")} · {out?.cabinClass}
            {booking.tripType === "round_trip" ? " · Round trip" : ""}
          </p>
        </div>
        <BookingStatusBadge status={booking.status} />
      </div>
      <div className="grid gap-1 text-sm sm:grid-cols-2">
        {out && (
          <p>
            <span className="text-muted-foreground">Departs </span>
            {segmentTime(out.departureTime, out.origin.timeZone)} ({out.origin.iataCode} local)
          </p>
        )}
        <p className="sm:text-right">
          <span className="text-muted-foreground">Passengers </span>
          {passengerCounts(booking.passengers.map((p) => p.type))}
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
        <p className="text-lg font-semibold tabular-nums text-brand-maroon">
          {formatMoney(booking.pricing.totalPrice, booking.pricing.currency)}
        </p>
        <div className="flex flex-wrap gap-2">
          {booking.status === "pending_payment" && (
            <Link href={`/checkout/flight/${booking.id}`} className={primaryButton}>
              Resume payment
            </Link>
          )}
          <Link href={`/bookings/flights/${booking.id}`} className={secondaryButton}>
            View details
          </Link>
        </div>
      </div>
    </li>
  );
}

/** FLT-25: Upcoming / Past / Cancelled, paginated. */
export default async function MyFlightBookingsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const raw = await searchParams;
  const tabKey = Array.isArray(raw.tab) ? raw.tab[0] : raw.tab;
  const tab = TABS.find((t) => t.key === tabKey) ?? TABS[0];
  const page = Math.max(1, Math.floor(Number(Array.isArray(raw.page) ? raw.page[0] : raw.page)) || 1);

  // the active tab's page, plus a 1-item read of the other tabs for their counts
  const results = await Promise.all(
    TABS.map((t) => (t.key === tab.key ? listMyFlightBookings(t.key, page, PAGE_SIZE) : listMyFlightBookings(t.key, 1, 1))),
  );
  const totals = Object.fromEntries(TABS.map((t, i) => [t.key, results[i].total]));
  const data = results[TABS.indexOf(tab)];
  const href = (key: BookingGroup, to = 1) => `/bookings/flights?tab=${key}${to > 1 ? `&page=${to}` : ""}`;

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 py-10 sm:px-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">My flight bookings</h1>
          <p className="mt-1 text-muted-foreground">Your trips, receipts and e-tickets in one place.</p>
        </div>
        <Link href="/flights" className={secondaryButton}>
          Book a flight
        </Link>
      </header>

      <nav aria-label="Booking groups" className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <Link
            key={t.key}
            href={href(t.key)}
            aria-current={t.key === tab.key ? "page" : undefined}
            className={cn(
              "rounded-full px-5 py-2 text-sm font-semibold transition",
              t.key === tab.key
                ? "bg-brand-navy text-white"
                : "border border-brand-navy/20 text-brand-navy hover:bg-brand-tan/30",
            )}
          >
            {t.label} ({totals[t.key]})
          </Link>
        ))}
      </nav>

      {data.items.length === 0 ? (
        <EmptyState
          title={page > 1 && data.total > 0 ? "No bookings on this page" : tab.empty}
          description={page > 1 && data.total > 0 ? "Go back to the first page." : tab.hint}
          action={
            page > 1 && data.total > 0 ? (
              <Link href={href(tab.key)} className={primaryButton}>
                First page
              </Link>
            ) : tab.key === "upcoming" ? (
              <Link href="/flights" className={primaryButton}>
                Search flights
              </Link>
            ) : undefined
          }
        />
      ) : (
        <ul className="flex flex-col gap-4">
          {data.items.map((b) => (
            <BookingRow key={b.id} booking={b} />
          ))}
        </ul>
      )}

      <BookingsPagination tab={tab.key} page={data.page} limit={data.limit} total={data.total} />
    </main>
  );
}
