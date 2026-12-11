"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ApiError } from "@/lib/api";
import { formatMoney } from "@/lib/format";
import { getPayment } from "../api.client";
import type { Payment, PaymentStatus } from "../types";
import { RefundStatusBadge } from "./RefundStatusBadge";

const STATUS_STYLE: Record<PaymentStatus, string> = {
  pending: "bg-brand-coffee",
  succeeded: "bg-brand-steel",
  failed: "bg-brand-maroon",
  cancelled: "bg-brand-maroon",
  partially_refunded: "bg-brand-coffee",
  refunded: "bg-brand-steel",
};

function label(s: string) {
  return s.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());
}

export function PaymentDetail({ paymentId }: { paymentId: string }) {
  const [payment, setPayment] = useState<Payment | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    getPayment(paymentId)
      .then((p) => !cancelled && setPayment(p))
      .catch((e) => {
        if (cancelled) return;
        setError(
          e instanceof ApiError
            ? e.messages.join(", ")
            : "Could not load this payment.",
        );
      });
    return () => {
      cancelled = true;
    };
  }, [paymentId]);

  const card = "rounded-2xl border border-brand-tan bg-white p-6 shadow-sm";

  if (error) return <div className={`${card} text-brand-maroon`}>{error}</div>;
  if (!payment) return <div className={card}>Loading payment…</div>;

  const bookingHref = `/bookings/${payment.bookingType === "flight" ? "flights" : "hotels"}/${payment.bookingId}`;

  return (
    <div className="space-y-4">
      <div className={card}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-3xl font-bold text-brand-navy">
            {formatMoney(payment.amount, payment.currency ?? "EGP")}
          </p>
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold text-white ${STATUS_STYLE[payment.status]}`}
          >
            {label(payment.status)}
          </span>
        </div>

        <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-muted-foreground">Payment ID</dt>
            <dd className="font-mono">{payment._id}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Booking type</dt>
            <dd>{label(payment.bookingType)}</dd>
          </div>
          {payment.createdAt && (
            <div>
              <dt className="text-muted-foreground">Created</dt>
              <dd>{new Date(payment.createdAt).toLocaleString()}</dd>
            </div>
          )}
          {payment.failureReason && (
            <div>
              <dt className="text-muted-foreground">Failure reason</dt>
              <dd className="text-brand-maroon">{payment.failureReason}</dd>
            </div>
          )}
        </dl>

        <Link href={bookingHref} className="mt-4 inline-block underline">
          View booking
        </Link>
      </div>

      {(payment.refundedAmount ?? 0) > 0 && (
        <div className={card}>
          <h2 className="mb-2 font-semibold text-brand-navy">Refund</h2>
          <RefundStatusBadge
            status="refunded"
            amount={payment.refundedAmount}
            currency={payment.currency}
          />
        </div>
      )}
    </div>
  );
}

export default PaymentDetail;