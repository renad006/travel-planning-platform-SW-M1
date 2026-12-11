import type { Metadata } from "next";
import Link from "next/link";
import { formatDate, formatMoney } from "@/lib/format";
import { BookingStatusBadge } from "@/features/flight-bookings/components/BookingStatusBadge";
import { CancelBooking } from "@/features/flight-bookings/components/CancelBooking";
import { CancellationDetails } from "@/features/flight-bookings/components/CancellationDetails";
import { ChangeHistory } from "@/features/flight-bookings/components/ChangeHistory";
import { BookingSummary } from "@/features/flight-bookings/components/BookingSummary";
import { HoldNotice } from "@/features/flight-bookings/components/HoldNotice";
import { routeLabel } from "@/features/flight-bookings/format";
import { getMyFlightBooking } from "@/features/flight-bookings/server";
import { card, heading, muted, primaryButton, secondaryButton } from "@/features/flight-bookings/styles";

// Dynamic SSR: status changes (payment webhook, hold expiry, cancellation).
export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Flight booking | Travel Platform", robots: { index: false } };

/** FLT-25 details, FLT-23 confirmation (checkout sends the user here after payment), FLT-26 cancel, FLT-27 change, FLT-28 seats. */
export default async function FlightBookingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const booking = await getMyFlightBooking(id);
  const isConfirmed = booking.status === "confirmed";

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-10 sm:px-6">
      <Link href="/bookings/flights" className="text-sm font-medium text-primary underline-offset-4 hover:underline">
        ← My flight bookings
      </Link>

      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">{routeLabel(booking.segments)}</h1>
          <p className="mt-1 text-muted-foreground">
            {booking.reference ? `Booking reference ${booking.reference}` : "Reference issued after payment"}
            {booking.createdAt ? ` · Booked ${formatDate(booking.createdAt)}` : ""}
          </p>
        </div>
        <BookingStatusBadge status={booking.status} />
      </header>

      {/* FLT-23: confirmation with reference and e-ticket */}
      {isConfirmed && (
        <section className="flex flex-col gap-4 rounded-2xl bg-brand-navy p-6 text-white sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-brand-tan">Booking confirmed</p>
            <p className="mt-1 font-mono text-2xl font-bold tracking-wider">{booking.reference}</p>
            {booking.eTicketNumber && <p className="mt-1 text-sm text-white/80">E-ticket {booking.eTicketNumber}</p>}
          </div>
          {/* A PDF download is a plain same-origin link (not JSON), so it cannot go through lib/api.ts.
              The httpOnly cookie is sent automatically through the /api rewrite. */}
          <a
            href={`/api/flight-bookings/${booking.id}/e-ticket`}
            download={`e-ticket-${booking.reference}.pdf`}
            className="inline-flex items-center justify-center rounded-full bg-brand-tan px-6 py-2.5 text-sm font-semibold text-brand-navy transition hover:opacity-90"
          >
            Download e-ticket (PDF)
          </a>
        </section>
      )}

      {booking.status === "pending_payment" && booking.holdExpiresAt && (
        <HoldNotice bookingId={booking.id} holdExpiresAt={booking.holdExpiresAt} />
      )}

      {booking.status === "expired" && (
        <section className={`${card} flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between`}>
          <p className="text-sm text-foreground">
            The payment was not completed within the hold time, so the seats were released. You were not charged.
          </p>
          <Link href="/flights" className={primaryButton}>
            Search flights
          </Link>
        </section>
      )}

      {booking.status === "cancelled" && <CancellationDetails booking={booking} />}

      <BookingSummary
        segments={booking.segments}
        passengers={booking.passengers}
        pricing={booking.pricing}
        policies={booking.policies}
      />

      {/* FLT-26: the backend blocks cancelling after departure; the preview shows that message */}
      {booking.changes && booking.changes.length > 0 && (
        <ChangeHistory changes={booking.changes} currency={booking.pricing.currency} />
      )}

      {/* FLT-27 (bonus): change flight, or finish a change waiting for payment */}
      {isConfirmed && booking.pendingChange && (
        <section className="flex flex-col gap-3 rounded-2xl border border-brand-coffee/30 bg-brand-tan/20 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-semibold text-foreground">
              Change to flight {booking.pendingChange.toFlightNumber} is waiting for payment
            </p>
            <p className={muted}>
              Pay {formatMoney(booking.pendingChange.amountDue, booking.pendingChange.currency)} before the hold ends, or
              cancel the change. Until then your booking stays on {booking.pendingChange.fromFlightNumber}.
            </p>
          </div>
          <Link href={`/bookings/flights/${booking.id}/change`} className={primaryButton}>
            Continue
          </Link>
        </section>
      )}
      {isConfirmed && !booking.pendingChange && (
        <section className={`${card} flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between`}>
          <div>
            <h2 className={heading}>Change flight</h2>
            <p className={muted}>Move to another date or time on the same route and cabin. You see the fare difference first.</p>
          </div>
          <Link href={`/bookings/flights/${booking.id}/change`} className={secondaryButton}>
            Change flight
          </Link>
        </section>
      )}

      {/* FLT-28 (bonus): seat selection */}
      {isConfirmed && (
        <section className={`${card} flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between`}>
          <div>
            <h2 className={heading}>Seats</h2>
            <p className={muted}>Choose a free seat for each passenger, up to 24 hours before departure.</p>
          </div>
          <Link href={`/bookings/flights/${booking.id}/seats`} className={secondaryButton}>
            Choose seats
          </Link>
        </section>
      )}

      {isConfirmed && <CancelBooking bookingId={booking.id} />}

      {booking.paymentId && (
        <div className="flex justify-end">
          <Link href={`/payments/${booking.paymentId}`} className={secondaryButton}>
            View payment
          </Link>
        </div>
      )}
    </main>
  );
}
