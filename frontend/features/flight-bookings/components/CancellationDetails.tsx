import { formatDate, formatMoney } from "@/lib/format";
import { RefundStatusBadge } from "@/features/payments/components/RefundStatusBadge";
import { card, heading, muted } from "../styles";
import type { FlightBooking } from "../types";

/** Cancelled booking: who cancelled, when, and the refund status (PAY-03). */
export function CancellationDetails({ booking }: { booking: FlightBooking }) {
  const c = booking.cancellation;
  if (!c) return null;
  const currency = booking.pricing.currency;

  return (
    <section className={`${card} flex flex-col gap-3`}>
      <h2 className={heading}>Cancellation</h2>
      <p className="text-sm text-foreground">
        {c.cancelledBy === "airline"
          ? "The airline cancelled this flight. You receive a full refund."
          : "You cancelled this booking."}{" "}
        <span className="text-muted-foreground">Cancelled on {formatDate(c.cancelledAt)}.</span>
      </p>
      {c.reason && <p className={muted}>Reason: {c.reason}</p>}
      {c.refundAmount != null && (
        <p className="text-sm">
          Refund: <strong>{formatMoney(c.refundAmount, currency)}</strong>
          {c.refundPercentage != null ? ` (${c.refundPercentage}% of ${formatMoney(booking.pricing.totalPrice, currency)})` : ""}
        </p>
      )}
      {c.refundId ? (
        <RefundStatusBadge refundId={c.refundId} currency={currency} detail={false} />
      ) : (
        c.refundAmount === 0 && <p className={muted}>No refund applies under the airline policy.</p>
      )}
    </section>
  );
}
