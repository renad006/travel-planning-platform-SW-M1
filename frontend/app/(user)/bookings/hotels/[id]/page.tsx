import type { Metadata } from "next";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { BackLink } from "@/features/hotels/components/BackLink";
import { CancelReservation } from "@/features/hotels/components/CancelReservation";
import { HoldTimer } from "@/features/hotels/components/HoldTimer";
import { PageTitle } from "@/features/hotels/components/PageTitle";
import { formatDate, formatPrice } from "@/features/hotels/format";
import { getMine, guestsLabel, roomLabel, STATUS_LABEL, type Reservation } from "@/features/hotels/reservations";
import { badge, redButton, surface } from "@/features/hotels/styles";
import { RefundStatusBadge } from "@/features/payments/components/RefundStatusBadge";
import { WriteReview } from "@/features/reviews/components/WriteReview";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Reservation details | Travel Platform" };

// Dynamic SSR: confirmation page (HTL-17) and full details (HTL-20) of one reservation.
export default async function ReservationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const booking = await getMine<Reservation>(
    `/api/hotel-bookings/${encodeURIComponent(id)}`,
    `/bookings/hotels/${id}`,
  );
  const now = new Date();
  const holding = booking.status === "pending_payment" && new Date(booking.holdExpiresAt ?? 0) > now;
  const cancellable = booking.status === "confirmed" && new Date(booking.checkIn) > now;
  const tiers = [...(booking.policiesSnapshot?.cancellationTiers ?? [])].sort(
    (a, b) => b.daysBeforeDeparture - a.daysBeforeDeparture,
  );
  const hotel = booking.hotelId;

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6">
      <BackLink href="/bookings/hotels">My reservations</BackLink>
      <PageTitle title={hotel?.name ?? "Hotel"} subtitle={hotel?.address ?? "Reservation details"}>
        <p className="mt-3 flex flex-wrap items-center gap-3">
          <StatusBadge status={STATUS_LABEL[booking.status]} className={badge} />
          {booking.reference && <span className="text-sm font-semibold">Reference {booking.reference}</span>}
        </p>
      </PageTitle>

      {booking.status === "confirmed" && (
        <p role="status" className="rounded-2xl bg-brand-tan/30 p-5 font-medium">
          Your reservation is confirmed. Keep your reference {booking.reference} for check-in.
        </p>
      )}
      {holding && (
        <div role="status" className={`flex flex-wrap items-center justify-between gap-3 p-5 ${surface}`}>
          <p>
            Waiting for payment. Time left on your room hold: <HoldTimer expiresAt={booking.holdExpiresAt!} />
          </p>
          <Link
            href={`/checkout/hotel/${booking._id}`}
            className={cn(buttonVariants({ size: "lg" }), "h-10 px-5", redButton)}
          >
            Continue to payment
          </Link>
        </div>
      )}
      {(booking.status === "expired" || (booking.status === "pending_payment" && !holding)) && (
        <p role="status" className={`p-5 ${surface}`}>
          The 10-minute hold ended without payment, so the rooms were released.
        </p>
      )}

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <section className={`flex flex-col gap-4 p-6 ${surface}`}>
          <h2 className="text-lg font-semibold tracking-tight">Your stay</h2>
          <dl className="grid gap-3 sm:grid-cols-2">
            {[
              { label: "Check-in", day: booking.checkIn, time: hotel?.checkInTime && `from ${hotel.checkInTime}` },
              { label: "Check-out", day: booking.checkOut, time: hotel?.checkOutTime && `by ${hotel.checkOutTime}` },
            ].map(({ label, day, time }) => (
              <div key={label} className="rounded-lg bg-brand-tan/25 p-3">
                <dt className="text-sm text-brand-navy/80">
                  {label} {time}
                </dt>
                <dd className="font-semibold">{formatDate(day)}</dd>
              </div>
            ))}
          </dl>
          <ul className="divide-y text-sm">
            {booking.rooms.map((room, index) => (
              <li key={index} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <p className="font-semibold">{roomLabel(room)}</p>
                  <p className="text-brand-navy/80">{guestsLabel(room)}</p>
                </div>
                <p>{formatPrice(room.pricePerNight)} per night</p>
              </li>
            ))}
          </ul>
          <p className="flex items-baseline justify-between gap-3 border-t pt-3">
            <span className="font-semibold">Total</span>
            <span className="text-2xl font-semibold text-brand-maroon tabular-nums">
              {formatPrice(booking.totalPrice)}
            </span>
          </p>
        </section>
        <div className="flex flex-col gap-4">
          {booking.status === "cancelled" ? (
            <section className={`flex flex-col gap-2 p-6 ${surface}`}>
              <h2 className="font-semibold">
                Cancelled{booking.cancelledBy === "hotel" ? " by the hotel" : ""}
              </h2>
              {booking.refundId && <RefundStatusBadge refundId={booking.refundId} />}
              <p className="text-sm">
                Refund: {formatPrice(booking.refundAmount ?? 0)} ({booking.refundPercentage ?? 0}% of the total)
              </p>
            </section>
          ) : (
            <section className={`p-6 ${surface}`}>
              <h2 className="font-semibold">Cancellation policy</h2>
              {tiers.length === 0 ? (
                <p className="mt-2 text-sm text-brand-navy/80">No refund on cancellation.</p>
              ) : (
                <ul className="mt-2 divide-y text-sm">
                  {tiers.map((tier) => (
                    <li key={tier.daysBeforeDeparture} className="flex justify-between gap-3 py-2">
                      <span>{tier.daysBeforeDeparture}+ days before check-in</span>
                      <span className="font-semibold text-brand-maroon">{tier.refundPercentage}% refund</span>
                    </li>
                  ))}
                  <li className="pt-2 text-sm text-brand-navy/80">Later cancellations are not refunded.</li>
                </ul>
              )}
            </section>
          )}

          {cancellable && <CancelReservation id={booking._id} />}
          {booking.status === "completed" && <WriteReview bookingId={booking._id} />}
          {booking.paymentId && booking.status !== "pending_payment" && (
            <Link href={`/payments/${booking.paymentId}`} className="self-start text-sm font-semibold underline">
              View payment details
            </Link>
          )}
        </div>
      </div>
    </main>
  );
}