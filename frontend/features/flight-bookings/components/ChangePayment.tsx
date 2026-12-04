"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Elements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Countdown } from "@/components/ui/countdown";
import { LoadingState } from "@/components/ui/loading-state";
import { useToast } from "@/components/ui/toast";
import { ApiError } from "@/lib/api";
import { formatMoney } from "@/lib/format";
import { retryPayment } from "@/features/payments/api.client";
import { StripePayForm } from "@/features/payments/components/StripePayForm";
import type { CreatePaymentResponse } from "@/features/payments/types";
import { flightBookingsApi } from "../api";
import { alertBox, card, heading, muted, primaryButton, secondaryButton } from "../styles";
import type { PendingChange } from "../types";

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ?? "");

type Step = "starting" | "pay" | "processing" | "waiting" | "expired" | "error";

const POLL_MS = 2000;
const POLL_TRIES = 30; // about 1 minute

function message(e: unknown): string {
  if (e instanceof ApiError) return e.messages.join(" ") || e.message;
  return "Something went wrong. Check your connection and try again.";
}

/**
 * FLT-27, dearer flight: the new seats are held for 10 minutes. The user pays the difference with
 * Stripe; only the backend webhook moves the booking, so we poll until the pending change is gone.
 */
export function ChangePayment({ bookingId, pending }: { bookingId: string; pending: PendingChange }) {
  const router = useRouter();
  const toast = useToast();
  const [step, setStep] = useState<Step>("starting");
  const [payment, setPayment] = useState<CreatePaymentResponse | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [askCancel, setAskCancel] = useState(false);
  const started = useRef(false);

  const money = (n: number) => formatMoney(n, pending.currency);
  const detailHref = `/bookings/flights/${bookingId}`;

  // create the PaymentIntent once (the backend uses an idempotency key, so a reload is safe)
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    flightBookingsApi
      .payChange(bookingId, pending.changeId)
      .then((p) => {
        setPayment(p);
        setStep("pay");
      })
      .catch((e) => {
        setError(message(e));
        setStep("error");
      });
  }, [bookingId, pending.changeId]);

  // after Stripe succeeds: wait for the webhook to apply the change
  useEffect(() => {
    if (step !== "processing") return;
    let tries = 0;
    let stopped = false;
    const tick = async () => {
      if (stopped) return;
      tries += 1;
      try {
        const b = await flightBookingsApi.get(bookingId);
        if (!b.pendingChange) {
          const applied = (b.changes ?? []).some(
            (c) => c.toFlightNumber === pending.toFlightNumber && c.direction === pending.direction,
          );
          if (applied) {
            toast.success(`Done. Your booking is now on flight ${pending.toFlightNumber}.`);
          } else {
            toast.error("The change was not applied. You were not moved to the new flight.");
          }
          router.push(detailHref);
          router.refresh();
          return;
        }
      } catch {
        // keep trying; a network blip should not end the wait
      }
      if (tries >= POLL_TRIES) {
        // paid at Stripe but the backend has not received the webhook yet
        setStep("waiting");
        return;
      }
      window.setTimeout(tick, POLL_MS);
    };
    window.setTimeout(tick, POLL_MS);
    return () => {
      stopped = true;
    };
  }, [step, bookingId, pending, router, toast, detailHref]);

  const onExpire = useCallback(() => {
    if (step === "pay" || step === "starting") setStep("expired");
  }, [step]);

  async function retry() {
    if (!payment) return;
    setBusy(true);
    try {
      setPayment(await retryPayment(payment.paymentId));
      setFailure(null);
    } catch (e) {
      setFailure(message(e));
    } finally {
      setBusy(false);
    }
  }

  async function cancelChange() {
    setBusy(true);
    try {
      await flightBookingsApi.cancelPendingChange(bookingId);
      setAskCancel(false);
      toast.success("Change cancelled. Your booking stays on the original flight.");
      router.push(detailHref);
      router.refresh();
    } catch (e) {
      setAskCancel(false);
      setError(message(e));
      setBusy(false);
    }
  }

  return (
    <section className={`${card} flex flex-col gap-4`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className={heading}>Pay the fare difference</h2>
          <p className={muted}>
            Flight {pending.fromFlightNumber} → {pending.toFlightNumber}. Your booking moves only after this payment.
          </p>
        </div>
        <div className="text-right">
          <p className="text-2xl font-semibold tabular-nums text-brand-maroon">{money(pending.amountDue)}</p>
          {step !== "processing" && step !== "waiting" && step !== "expired" && (
            <p className="flex items-center justify-end gap-2 text-sm text-muted-foreground">
              Seats held <Countdown expiresAt={pending.holdExpiresAt} onExpire={onExpire} />
            </p>
          )}
        </div>
      </div>

      {step === "starting" && <LoadingState label="Preparing the payment..." />}

      {step === "pay" && payment && (
        <>
          <Elements key={payment.clientSecret} stripe={stripePromise} options={{ clientSecret: payment.clientSecret }}>
            <StripePayForm
              label={`Pay ${money(pending.amountDue)}`}
              onSucceeded={() => setStep("processing")}
              onFailed={(reason) => setFailure(reason)}
            />
          </Elements>
          {failure && (
            <div role="alert" className={alertBox}>
              <p>Payment failed: {failure}</p>
              <button type="button" onClick={retry} disabled={busy} className={`${primaryButton} mt-3`}>
                {busy ? "Please wait..." : "Retry payment"}
              </button>
            </div>
          )}
        </>
      )}

      {step === "processing" && <LoadingState label="Payment received. Moving your booking to the new flight..." />}

      {step === "waiting" && (
        <div role="status" className={alertBox}>
          <p>
            Your payment went through, but we are still waiting for the confirmation from the payment provider. Do not pay
            again. Your booking moves to {pending.toFlightNumber} as soon as it arrives. If it arrives after the seat hold
            ends, the payment is refunded in full.
          </p>
          <button type="button" className={`${primaryButton} mt-3`} onClick={() => setStep("processing")}>
            Check again
          </button>
        </div>
      )}

      {step === "expired" && (
        <p role="alert" className={alertBox}>
          The 10 minutes ran out, so the new seats were released. Your booking stays on flight {pending.fromFlightNumber}.
        </p>
      )}

      {step === "error" && error && (
        <p role="alert" className={alertBox}>
          {error}
        </p>
      )}

      <div className="flex flex-col-reverse gap-3 border-t border-border pt-4 sm:flex-row sm:justify-between">
        <button type="button" className={secondaryButton} onClick={() => router.push(detailHref)}>
          Back to booking
        </button>
        {(step === "pay" || step === "starting" || step === "error") && (
          <button type="button" className={secondaryButton} onClick={() => setAskCancel(true)} disabled={busy}>
            Cancel this change
          </button>
        )}
      </div>

      <ConfirmDialog
        open={askCancel}
        title="Cancel the flight change?"
        description={`The held seats on ${pending.toFlightNumber} are released and nothing is charged. Your booking stays on ${pending.fromFlightNumber}.`}
        confirmLabel="Cancel change"
        cancelLabel="Keep it"
        loading={busy}
        onConfirm={cancelChange}
        onCancel={() => setAskCancel(false)}
      />
    </section>
  );
}
