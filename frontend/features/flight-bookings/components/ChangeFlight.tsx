"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { FormField } from "@/components/ui/form-field";
import { LoadingState } from "@/components/ui/loading-state";
import { useToast } from "@/components/ui/toast";
import { ApiError } from "@/lib/api";
import { formatMoney } from "@/lib/format";
import { cn } from "@/lib/utils";
import { flightBookingsApi } from "../api";
import { formatDuration, segmentTime } from "../format";
import { card, input, muted, primaryButton, secondaryButton } from "../styles";
import type { ChangeOption, ChangeOptions, FareDifference, FlightBooking, PendingChange, SegmentDirection } from "../types";
import { ChangePayment } from "./ChangePayment";

function message(e: unknown): string {
  if (e instanceof ApiError) return e.messages.join(" ") || e.message;
  return "Something went wrong. Check your connection and try again.";
}

/** "Pay USD 40.00" / "Refund USD 25.00" / "Same price". */
function DifferenceBadge({ diff, currency }: { diff: FareDifference; currency: string }) {
  const text =
    diff.direction === "pay"
      ? `Pay ${formatMoney(diff.amount, currency)} more`
      : diff.direction === "refund"
        ? `Refund ${formatMoney(diff.amount, currency)}`
        : "Same price";
  const tone =
    diff.direction === "pay"
      ? "bg-brand-maroon/10 text-brand-maroon"
      : diff.direction === "refund"
        ? "bg-brand-steel/15 text-brand-navy"
        : "bg-brand-tan/40 text-brand-navy";
  return <span className={cn("rounded-full px-3 py-1 text-xs font-semibold", tone)}>{text}</span>;
}

/** FLT-27: move one flight of a Confirmed booking to another flight on the same route and cabin. */
export function ChangeFlight({ booking, initialSegment }: { booking: FlightBooking; initialSegment: SegmentDirection }) {
  const router = useRouter();
  const toast = useToast();
  const isRoundTrip = booking.segments.length > 1;

  const [segment, setSegment] = useState<SegmentDirection>(initialSegment);
  const [date, setDate] = useState("");
  const [data, setData] = useState<ChangeOptions | null>(null);
  const [loading, setLoading] = useState(!booking.pendingChange);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selected, setSelected] = useState<ChangeOption | null>(null);
  const [changing, setChanging] = useState(false);
  const [pending, setPending] = useState<PendingChange | null>(booking.pendingChange ?? null);

  const current = booking.segments.find((s) => s.direction === segment) ?? booking.segments[0];
  const currency = data?.currency ?? booking.pricing.currency;

  const load = useCallback(
    async (seg: SegmentDirection, day: string) => {
      setLoading(true);
      setLoadError(null);
      try {
        setData(await flightBookingsApi.changeOptions(booking.id, seg, day || undefined));
      } catch (e) {
        setData(null);
        setLoadError(message(e));
      } finally {
        setLoading(false);
      }
    },
    [booking.id],
  );

  // first load of the options (later loads come from the segment tabs and the date search)
  useEffect(() => {
    if (booking.pendingChange) return;
    let live = true;
    flightBookingsApi
      .changeOptions(booking.id, initialSegment)
      .then((d) => live && setData(d))
      .catch((e) => live && setLoadError(message(e)))
      .finally(() => live && setLoading(false));
    return () => {
      live = false;
    };
  }, [booking.id, booking.pendingChange, initialSegment]);

  async function confirmChange() {
    if (!selected) return;
    setChanging(true);
    try {
      const updated = await flightBookingsApi.changeFlight(booking.id, segment, selected.flightId);
      setSelected(null);
      if (updated.pendingChange) {
        // dearer flight: seats held, pay the difference now
        setPending(updated.pendingChange);
        toast.success("New seats held for 10 minutes. Pay the difference to complete the change.");
      } else {
        toast.success(
          selected.fareDifference.direction === "refund"
            ? `Flight changed. ${formatMoney(selected.fareDifference.amount, currency)} will be refunded.`
            : "Flight changed.",
        );
        router.push(`/bookings/flights/${booking.id}`);
        router.refresh();
      }
    } catch (e) {
      setSelected(null);
      toast.error(message(e));
      void load(segment, date); // seats or prices may have moved
    } finally {
      setChanging(false);
    }
  }

  if (pending) return <ChangePayment bookingId={booking.id} pending={pending} />;

  const confirmText = selected
    ? [
        `Move your ${segment} flight from ${current.flightNumber} to ${selected.flightNumber} on ${segmentTime(selected.departureTime, current.origin.timeZone)}?`,
        selected.fareDifference.direction === "pay"
          ? `You pay the difference of ${formatMoney(selected.fareDifference.amount, currency)} on the next screen. The new seats are held for 10 minutes.`
          : selected.fareDifference.direction === "refund"
            ? `The new flight is cheaper: ${formatMoney(selected.fareDifference.amount, currency)} is refunded to your card.`
            : "The price stays the same.",
        "Your reference and e-ticket number stay the same. Baggage does not change; any chosen seats are cleared.",
      ].join(" ")
    : undefined;

  return (
    <div className="flex flex-col gap-5">
      {isRoundTrip && (
        <nav aria-label="Flight to change" className="flex flex-wrap gap-2">
          {(["outbound", "return"] as const).map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={segment === s}
              onClick={() => {
                setSegment(s);
                setDate("");
                void load(s, "");
              }}
              className={cn(
                "rounded-full px-5 py-2 text-sm font-semibold transition",
                segment === s ? "bg-brand-navy text-white" : "border border-brand-navy/20 text-brand-navy hover:bg-brand-tan/30",
              )}
            >
              {s === "outbound" ? "Outbound flight" : "Return flight"}
            </button>
          ))}
        </nav>
      )}

      <section className={card}>
        <p className="text-xs font-semibold uppercase tracking-wide text-brand-steel">Current flight</p>
        <div className="mt-2 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-lg font-semibold text-foreground">
            {current.flightNumber} · {current.origin.iataCode} → {current.destination.iataCode} · {current.cabinClass}
          </p>
          <p className="text-sm">{formatMoney(current.fareSubtotal, booking.pricing.currency)} paid for this flight</p>
        </div>
        <p className={muted}>
          Departs {segmentTime(current.departureTime, current.origin.timeZone)} · Arrives{" "}
          {segmentTime(current.arrivalTime, current.destination.timeZone)} (local times)
        </p>
      </section>

      <form
        className={`${card} flex flex-col gap-3 sm:flex-row sm:items-end`}
        onSubmit={(e) => {
          e.preventDefault();
          void load(segment, date);
        }}
      >
        <div className="flex-1">
          <FormField label="New departure date (optional)" htmlFor="change-date" hint="Leave empty to see the next 30 days">
            <input id="change-date" type="date" className={input} value={date} onChange={(e) => setDate(e.target.value)} />
          </FormField>
        </div>
        <div className="flex gap-2">
          {date && (
            <button
              type="button"
              className={secondaryButton}
              onClick={() => {
                setDate("");
                void load(segment, "");
              }}
            >
              Clear
            </button>
          )}
          <button type="submit" className={primaryButton} disabled={loading}>
            Show flights
          </button>
        </div>
      </form>

      {loading ? (
        <LoadingState label="Looking for other flights..." />
      ) : loadError ? (
        <ErrorState message={loadError} onRetry={() => void load(segment, date)} />
      ) : !data || data.options.length === 0 ? (
        <EmptyState
          title="No other flights found"
          description={
            date
              ? "There is no flight on this route and cabin that day. Try another date."
              : "The airline has no other flight on this route and cabin in the next 30 days."
          }
        />
      ) : (
        <ul className="flex flex-col gap-3" aria-label="Flights you can change to">
          {data.options.map((o) => (
            <li key={o.flightId} className={cn(card, "flex flex-col gap-3", !o.canChange && "opacity-70")}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-lg font-semibold text-foreground">
                    {o.flightNumber} · {o.originAirport} → {o.destinationAirport}
                  </p>
                  <p className="text-sm">
                    Departs {segmentTime(o.departureTime, current.origin.timeZone)} · Arrives{" "}
                    {segmentTime(o.arrivalTime, current.destination.timeZone)}
                  </p>
                  <p className={muted}>
                    {formatDuration(Math.round((Date.parse(o.arrivalTime) - Date.parse(o.departureTime)) / 60000))} ·{" "}
                    {o.seatsLeft} seat{o.seatsLeft === 1 ? "" : "s"} left in {o.cabinClass}
                  </p>
                </div>
                <div className="flex flex-col items-start gap-1 sm:items-end">
                  <DifferenceBadge diff={o.fareDifference} currency={currency} />
                  <p className="text-sm tabular-nums text-muted-foreground">
                    New fare {formatMoney(o.newFareSubtotal, currency)}
                  </p>
                </div>
              </div>
              {o.canChange ? (
                <div className="flex justify-end">
                  <button type="button" className={primaryButton} onClick={() => setSelected(o)}>
                    Change to this flight
                  </button>
                </div>
              ) : (
                <p className="text-sm text-brand-maroon">Not possible: {o.reason}</p>
              )}
            </li>
          ))}
        </ul>
      )}

      <p className="text-sm text-muted-foreground">
        Only flights of the same airline, route and cabin are shown. The fare difference is for all passengers.
      </p>

      <ConfirmDialog
        open={!!selected}
        title="Change your flight?"
        description={confirmText}
        confirmLabel={
          selected?.fareDifference.direction === "pay"
            ? `Hold seats and pay ${formatMoney(selected.fareDifference.amount, currency)}`
            : "Change flight"
        }
        cancelLabel="Keep my flight"
        loading={changing}
        onConfirm={confirmChange}
        onCancel={() => setSelected(null)}
      />
    </div>
  );
}
