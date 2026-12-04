"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/ui/toast";
import { ApiError } from "@/lib/api";
import type { FlightCabin, FlightDetails } from "@/features/flights/types";
import { flightBookingsApi } from "../api";
import { PLATFORM_CURRENCY } from "../format";
import {
  cleanPassenger,
  emptyPassengers,
  validatePassenger,
  type BaggageRules,
  type PassengerErrors,
} from "../passengers";
import { alertBox, primaryButton, secondaryButton } from "../styles";
import type { BookingQuote, CreateFlightBookingBody, PassengerInput } from "../types";
import { BookingSummary } from "./BookingSummary";
import { PassengerForm } from "./PassengerForm";

export interface BookingLeg {
  flight: FlightDetails;
  cabin: FlightCabin;
}

type Props = {
  outbound: BookingLeg;
  inbound?: BookingLeg;
  counts: { adults: number; children: number; infants: number };
  /** Where "back to search" goes. */
  searchHref: string;
};

type Step = "passengers" | "review";

const STEPS: { key: Step | "payment"; label: string }[] = [
  { key: "passengers", label: "Passengers" },
  { key: "review", label: "Review" },
  { key: "payment", label: "Payment" },
];

function errorMessages(e: unknown): string[] {
  if (e instanceof ApiError) return e.messages.length ? e.messages : [e.message];
  return ["Something went wrong. Check your connection and try again."];
}

/** Today's date (YYYY-MM-DD) in the browser's time zone. Called from event handlers only. */
function localToday(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** FLT-19 → FLT-21 → FLT-22, then hand over to Member 5's checkout. */
export function BookingWizard({ outbound, inbound, counts, searchHref }: Props) {
  const router = useRouter();
  const toast = useToast();
  const topRef = useRef<HTMLDivElement>(null);

  const [step, setStep] = useState<Step>("passengers");
  const [passengers, setPassengers] = useState<PassengerInput[]>(() => emptyPassengers(counts));
  const [errors, setErrors] = useState<PassengerErrors[]>([]);
  const [serverErrors, setServerErrors] = useState<string[]>([]);
  const [quote, setQuote] = useState<BookingQuote | null>(null);
  const [busy, setBusy] = useState(false);
  const [seatsGone, setSeatsGone] = useState(false);

  // Age is checked on the local departure date at the origin airport (FLT-12b).
  const departureDate = outbound.flight.departure.local.slice(0, 10);
  const baggage: BaggageRules = {
    policy: outbound.flight.baggagePolicy,
    // the backend caps the weight with the outbound cabin's max weight per bag
    maxWeightKg: outbound.cabin.maxWeightKg,
  };

  const body = (list: PassengerInput[]): CreateFlightBookingBody => ({
    outbound: { flightId: outbound.flight._id, cabinClass: outbound.cabin.cabinClass },
    ...(inbound ? { return: { flightId: inbound.flight._id, cabinClass: inbound.cabin.cabinClass } } : {}),
    passengers: list.map(cleanPassenger),
  });

  const scrollTop = () => topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });

  const updatePassenger = (i: number, next: PassengerInput) => {
    setPassengers((prev) => prev.map((p, j) => (j === i ? next : p)));
    // clear the errors of the fields that changed
    if (errors[i]) setErrors((prev) => prev.map((e, j) => (j === i ? {} : e)));
  };

  async function toReview() {
    const today = localToday();
    const found = passengers.map((p) => validatePassenger(p, departureDate, today, baggage));
    setErrors(found);
    setServerErrors([]);
    const firstBad = found.findIndex((e) => Object.keys(e).length > 0);
    if (firstBad >= 0) {
      const FIELD_ID: Record<string, string> = {
        fullName: "name",
        dateOfBirth: "dob",
        passportNumber: "passport",
        extraBags: "bags",
        extraBagWeightKg: "weight",
      };
      const field = Object.keys(found[firstBad])[0];
      document.getElementById(`p${firstBad}-${FIELD_ID[field] ?? "name"}`)?.focus();
      toast.error("Please fix the highlighted fields.");
      return;
    }
    setBusy(true);
    try {
      setQuote(await flightBookingsApi.quote(body(passengers)));
      setStep("review");
      scrollTop();
    } catch (e) {
      setServerErrors(errorMessages(e));
      scrollTop();
    } finally {
      setBusy(false);
    }
  }

  async function proceedToPayment() {
    setBusy(true);
    setServerErrors([]);
    try {
      const booking = await flightBookingsApi.hold(body(passengers));
      toast.success("Seats held for 10 minutes. Complete your payment to confirm.");
      router.push(`/checkout/flight/${booking.id}`);
      // keep the button disabled while the checkout page loads
    } catch (e) {
      // 409 = not enough seats left / flight no longer bookable
      if (e instanceof ApiError && e.statusCode === 409) setSeatsGone(true);
      setServerErrors(errorMessages(e));
      setBusy(false);
      scrollTop();
    }
  }

  const currentIndex = STEPS.findIndex((s) => s.key === step);

  return (
    <div ref={topRef} className="flex scroll-mt-24 flex-col gap-6">
      <ol aria-label="Booking steps" className="flex flex-wrap items-center gap-2 text-sm">
        {STEPS.map((s, i) => (
          <li key={s.key} className="flex items-center gap-2">
            <span
              aria-current={i === currentIndex ? "step" : undefined}
              className={
                i === currentIndex
                  ? "rounded-full bg-brand-navy px-3 py-1 font-semibold text-white"
                  : i < currentIndex
                    ? "rounded-full bg-brand-tan px-3 py-1 font-medium text-brand-navy"
                    : "rounded-full border border-brand-navy/20 px-3 py-1 text-muted-foreground"
              }
            >
              {i + 1}. {s.label}
            </span>
            {i < STEPS.length - 1 && <span aria-hidden="true" className="text-muted-foreground">›</span>}
          </li>
        ))}
      </ol>

      {serverErrors.length > 0 && (
        <div role="alert" className={alertBox}>
          {serverErrors.map((m) => (
            <p key={m}>{m}</p>
          ))}
          {seatsGone && (
            <Link href={searchHref} className="mt-2 inline-block font-semibold underline underline-offset-4">
              Search for another flight
            </Link>
          )}
        </div>
      )}

      {step === "passengers" && (
        <>
          <p className="text-sm text-muted-foreground">
            Enter each traveller exactly as on their passport or ID. Fields marked * are required.
          </p>
          {passengers.map((p, i) => (
            <PassengerForm
              key={i}
              index={i}
              value={p}
              errors={errors[i] ?? {}}
              baggage={baggage}
              freeBags={outbound.cabin.freeBags}
              currency={PLATFORM_CURRENCY}
              maxDob={departureDate}
              onChange={(next) => updatePassenger(i, next)}
            />
          ))}
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
            <Link href={searchHref} className={secondaryButton}>
              Back to search
            </Link>
            <button type="button" className={primaryButton} onClick={toReview} disabled={busy}>
              {busy ? "Checking..." : "Continue to review"}
            </button>
          </div>
        </>
      )}

      {step === "review" && quote && (
        <>
          <BookingSummary
            segments={quote.segments}
            passengers={quote.passengers}
            pricing={quote.pricing}
            policies={quote.policies}
          />
          <p className="text-sm text-muted-foreground">
            Nothing is reserved yet. When you proceed, your seats are held for {quote.holdMinutes} minutes while you
            accept the airline policies and pay.
          </p>
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
            <button
              type="button"
              className={secondaryButton}
              disabled={busy}
              onClick={() => {
                setStep("passengers");
                setServerErrors([]);
                setSeatsGone(false);
                scrollTop();
              }}
            >
              Edit passengers
            </button>
            <button type="button" className={primaryButton} onClick={proceedToPayment} disabled={busy || seatsGone}>
              {busy ? "Holding your seats..." : "Proceed to payment"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
