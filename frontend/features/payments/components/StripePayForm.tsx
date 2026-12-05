"use client";

import { useState, type FormEvent } from "react";
import { PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";

/** Must be rendered inside <Elements>. Confirms the payment; the webhook (not this form) confirms the booking. */
export function StripePayForm({
  label,
  onSucceeded,
  onFailed,
}: {
  label: string;
  onSucceeded: () => void;
  onFailed: (message: string) => void;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!stripe || !elements) return;
    setBusy(true);
    const { error } = await stripe.confirmPayment({
      elements,
      redirect: "if_required",
      confirmParams: { return_url: window.location.href },
    });
    setBusy(false);
    if (error) onFailed(error.message ?? "The payment could not be completed.");
    else onSucceeded();
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      {/* Card only: Link would add extra methods (Bank, Klarna) that the webhook flow does not cover */}
      <PaymentElement options={{ wallets: { link: "never" } }} />
      <button
        type="submit"
        disabled={!stripe || busy}
        className="w-full rounded-full bg-brand-maroon px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
      >
        {busy ? "Processing..." : label}
      </button>
    </form>
  );
}