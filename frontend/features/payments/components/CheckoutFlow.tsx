"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Elements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { ApiError } from "@/lib/api";
import { formatMoney } from "@/lib/format";
import {
  acceptPolicies,
  createPayment,
  getPayableBooking,
  retryPayment,
} from "../api.client";
import type {
  BookingType,
  CreatePaymentResponse,
  PayableBookingView,
} from "../types";
import { PoliciesPanel } from "./PoliciesPanel";
import { StripePayForm } from "./StripePayForm";

const stripePromise = loadStripe(
  process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ?? "",
);

type Step = "loading" | "review" | "pay" | "processing" | "done" | "expired" | "error";

const DEAD = ["expired", "cancelled", "cancelled_by_user", "hold_expired"];
const PAID = ["confirmed", "completed"];

function errMsg(e: unknown, fallback: string) {
  if (e instanceof ApiError) return e.messages?.join(", ") || e.message || fallback;
  return e instanceof Error ? e.message : fallback;
}

function Countdown({ expiresAt, onExpire }: { expiresAt: string; onExpire: () => void }) {
  const [left, setLeft] = useState(() => new Date(expiresAt).getTime() - Date.now());

  useEffect(() => {
    const id = setInterval(() => {
      const ms = new Date(expiresAt).getTime() - Date.now();
      setLeft(ms);
      if (ms <= 0) {
        clearInterval(id);
        onExpire();
      }
    }, 1000);
    return () => clearInterval(id);
  }, [expiresAt, onExpire]);

  const s = Math.max(0, Math.floor(left / 1000));
  const mm = String(Math.floor(s / 60)).padStart(2, "0");
  const ss = String(s % 60).padStart(2, "0");
  return (
    <p className="text-sm text-muted-foreground">
      Your hold expires in <strong className="text-brand-maroon">{mm}:{ss}</strong>
    </p>
  );
}

export function CheckoutFlow({
  type,
  bookingId,
}: {
  type: BookingType;
  bookingId: string;
}) {
  const [step, setStep] = useState<Step>("loading");
  const [booking, setBooking] = useState<PayableBookingView | null>(null);
  const [accepted, setAccepted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [payment, setPayment] = useState<CreatePaymentResponse | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const [timedOut, setTimedOut] = useState(false);

  const myBookingsHref = `/bookings/${type === "flight" ? "flights" : "hotels"}`;
  const backHref = type === "flight" ? "/flights" : "/hotels";

  const route = useCallback((b: PayableBookingView) => {
    if (PAID.includes(b.status)) return "done" as const;
    if (DEAD.includes(b.status)) return "expired" as const;
    if (b.holdExpiresAt && new Date(b.holdExpiresAt).getTime() <= Date.now())
      return "expired" as const;
    return "review" as const;
  }, []);

  // Load booking
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const b = await getPayableBooking(type, bookingId);
        if (cancelled) return;
        setBooking(b);
        setAccepted(!!b.policiesAcceptedAt);
        setStep(route(b));
      } catch (e) {
        if (cancelled) return;
        setError(errMsg(e, "Could not load this booking."));
        setStep("error");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [type, bookingId, route]);

  // Poll after payment succeeded
  useEffect(() => {
    if (step !== "processing") return;
    let tries = 0;
    const id = setInterval(async () => {
      tries += 1;
      try {
        const b = await getPayableBooking(type, bookingId);
        if (b.status !== "pending_payment") {
          clearInterval(id);
          setBooking(b);
          setStep(PAID.includes(b.status) ? "done" : "expired");
          return;
        }
      } catch {
        /* keep polling */
      }
      if (tries >= 30) {
        clearInterval(id);
        setTimedOut(true);
      }
    }, 2000);
    return () => clearInterval(id);
  }, [step, type, bookingId]);

  const handleExpire = useCallback(() => setStep("expired"), []);

  async function continueToPayment() {
    if (!accepted) return;
    setBusy(true);
    setError(null);
    try {
      try {
        await acceptPolicies(type, bookingId);
      } catch (e) {
        if (!(e instanceof ApiError && e.statusCode === 409)) throw e;
      }
      const p = await createPayment(type, bookingId);
      setPayment(p);
      setFailure(null);
      setStep("pay");
    } catch (e) {
      setError(errMsg(e, "Could not start the payment."));
    } finally {
      setBusy(false);
    }
  }

  async function retry() {
    if (!payment) return;
    setBusy(true);
    setError(null);
    try {
      const p = await retryPayment(payment.paymentId);
      setPayment(p);
      setFailure(null);
    } catch (e) {
      setError(errMsg(e, "Could not retry the payment."));
    } finally {
      setBusy(false);
    }
  }

  const card = "rounded-2xl border border-brand-tan bg-white p-6 shadow-sm";
  const primary =
    "rounded-full bg-brand-maroon px-6 py-2.5 text-sm font-semibold text-white disabled:opacity-50";

  if (step === "loading") return <div className={card}>Loading your booking…</div>;

  if (step === "error")
    return (
      <div className={card}>
        <p className="text-brand-maroon">{error}</p>
        <Link href={myBookingsHref} className="mt-3 inline-block underline">
          Back to my bookings
        </Link>
      </div>
    );

  if (step === "expired")
    return (
      <div className={`${card} text-center`}>
        <h2 className="text-xl font-semibold text-brand-navy">This hold is no longer active</h2>
        <p className="mt-2 text-muted-foreground">
          The hold expired or the booking was cancelled. Please start again.
        </p>
        <Link href={backHref} className={`${primary} mt-4 inline-block`}>
          Search again
        </Link>
      </div>
    );

  if (step === "done")
    return (
      <div className={`${card} text-center`}>
        <h2 className="text-xl font-semibold text-brand-navy">Payment received</h2>
        <p className="mt-2 text-muted-foreground">
          Your {type} booking is confirmed
          {booking?.reference ? (
            <>
              {" "}(reference <strong>{booking.reference}</strong>)
            </>
          ) : null}
          .
        </p>
        <Link href={`${myBookingsHref}/${bookingId}`} className={`${primary} mt-4 inline-block`}>
          View booking
        </Link>
      </div>
    );

  if (step === "processing")
    return (
      <div className={`${card} text-center`}>
        <h2 className="text-xl font-semibold text-brand-navy">Confirming your payment…</h2>
        <p className="mt-2 text-muted-foreground">
          {timedOut
            ? "Still processing. You can check your bookings in a minute."
            : "This usually takes a few seconds. Please don't close this page."}
        </p>
        {timedOut && (
          <Link href={myBookingsHref} className={`${primary} mt-4 inline-block`}>
            Go to my bookings
          </Link>
        )}
      </div>
    );

  // review + pay
  return (
    <div className="space-y-4">
      <div className={card}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-sm text-muted-foreground">
              Reference {booking?.reference ?? bookingId}
            </p>
            <p className="text-2xl font-bold text-brand-navy">
              {formatMoney(booking?.totalPrice ?? 0, booking?.currency ?? "EGP")}
            </p>
          </div>
          {booking?.holdExpiresAt && (
            <Countdown expiresAt={booking.holdExpiresAt} onExpire={handleExpire} />
          )}
        </div>
      </div>

      <PoliciesPanel policies={booking?.policiesSnapshot ?? booking?.policies} type={type} />

      {step === "review" && (
        <div className={card}>
          <label className="flex items-start gap-2 text-sm">
            <input
              type="checkbox"
              checked={accepted}
              onChange={(e) => setAccepted(e.target.checked)}
              className="mt-1"
            />
            <span>I have read and accept the cancellation and booking policies.</span>
          </label>
          {error && <p className="mt-3 text-sm text-brand-maroon">{error}</p>}
          <button
            onClick={continueToPayment}
            disabled={!accepted || busy}
            className={`${primary} mt-4`}
          >
            {busy ? "Please wait…" : "Continue to payment"}
          </button>
        </div>
      )}

      {step === "pay" && payment && (
        <div className={card}>
          <Elements
            key={payment.paymentId}
            stripe={stripePromise}
            options={{ clientSecret: payment.clientSecret }}
          >
            <StripePayForm
              label={`Pay ${formatMoney(booking?.totalPrice ?? 0, booking?.currency ?? "EGP")}`}
              onSucceeded={() => setStep("processing")}
              onFailed={(reason: string) => setFailure(reason)}
            />
          </Elements>

          {failure && (
            <div className="mt-4 rounded-lg border border-brand-maroon/40 p-3 text-sm">
              <p className="text-brand-maroon">Payment failed: {failure}</p>
              <button onClick={retry} disabled={busy} className={`${primary} mt-3`}>
                {busy ? "Please wait…" : "Retry payment"}
              </button>
            </div>
          )}
          {error && <p className="mt-3 text-sm text-brand-maroon">{error}</p>}
        </div>
      )}
    </div>
  );
}

export default CheckoutFlow;