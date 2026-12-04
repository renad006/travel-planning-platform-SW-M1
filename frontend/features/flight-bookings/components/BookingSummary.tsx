import { formatMoney } from "@/lib/format";
import { PASSENGER_LABEL } from "../passengers";
import { formatDuration, segmentTime } from "../format";
import { card, heading, muted } from "../styles";
import type { PassengerView, PoliciesSnapshot, PricingView, SegmentView } from "../types";

/** One flight leg with local times at each airport (GEN-06). */
export function SegmentRow({ segment }: { segment: SegmentView }) {
  return (
    <div className="flex flex-col gap-2 rounded-xl bg-brand-tan/15 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-brand-steel">
          {segment.direction === "return" ? "Return" : "Outbound"} · {segment.flightNumber} · {segment.cabinClass}
        </p>
        <p className="mt-1 font-semibold text-foreground">
          {segment.origin.iataCode} → {segment.destination.iataCode}
        </p>
        <p className={muted}>
          {segment.origin.name ?? segment.origin.iataCode} to {segment.destination.name ?? segment.destination.iataCode}
        </p>
      </div>
      <div className="text-sm sm:text-right">
        <p>
          <span className="text-muted-foreground">Departs </span>
          {segmentTime(segment.departureTime, segment.origin.timeZone)}
        </p>
        <p>
          <span className="text-muted-foreground">Arrives </span>
          {segmentTime(segment.arrivalTime, segment.destination.timeZone)}
        </p>
        <p className="text-muted-foreground">{formatDuration(segment.durationMinutes)} · local times</p>
      </div>
    </div>
  );
}

/** FLT-21: flight(s), passengers, baggage and the total, in the platform currency (PAY-04). */
export function BookingSummary({
  segments,
  passengers,
  pricing,
  policies,
}: {
  segments: SegmentView[];
  passengers: PassengerView[];
  pricing: PricingView;
  policies: PoliciesSnapshot | null;
}) {
  const money = (n: number) => formatMoney(n, pricing.currency);
  const tiers = [...(policies?.cancellationTiers ?? [])].sort((a, b) => b.daysBeforeDeparture - a.daysBeforeDeparture);

  return (
    <div className="flex flex-col gap-5">
      <section className={card}>
        <h2 className={`${heading} mb-3`}>{segments.length > 1 ? "Your flights" : "Your flight"}</h2>
        <div className="flex flex-col gap-3">
          {segments.map((s) => (
            <SegmentRow key={s.direction + s.flightId} segment={s} />
          ))}
        </div>
      </section>

      <section className={card}>
        <h2 className={`${heading} mb-3`}>Passengers and baggage</h2>
        <ul className="divide-y divide-border">
          {passengers.map((p, i) => (
            <li key={p.id ?? i} className="flex flex-wrap items-start justify-between gap-2 py-3 text-sm">
              <div>
                <p className="font-medium text-foreground">{p.fullName}</p>
                <p className="text-muted-foreground">
                  {PASSENGER_LABEL[p.type]} · Born {p.dateOfBirth.slice(0, 10)} · ID {p.passportNumber}
                </p>
                {p.extraBags > 0 && (
                  <p className="text-muted-foreground">
                    {p.extraBags} extra bag{p.extraBags === 1 ? "" : "s"}, {p.extraBagWeightKg} kg
                  </p>
                )}
              </div>
              <div className="text-right tabular-nums">
                <p>{money(p.fare)}</p>
                {p.baggageFee > 0 && <p className="text-muted-foreground">+ {money(p.baggageFee)} bags</p>}
              </div>
            </li>
          ))}
        </ul>
        <dl className="mt-3 space-y-1 border-t border-border pt-3 text-sm tabular-nums">
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Fares</dt>
            <dd>{money(pricing.fareTotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Extra baggage</dt>
            <dd>{money(pricing.baggageTotal)}</dd>
          </div>
          <div className="flex justify-between pt-2 text-lg font-semibold text-brand-maroon">
            <dt>Total</dt>
            <dd>{money(pricing.totalPrice)}</dd>
          </div>
        </dl>
      </section>

      {tiers.length > 0 && (
        <section className={card}>
          <h2 className={`${heading} mb-2`}>Cancellation policy</h2>
          <ul className="space-y-1 text-sm">
            {tiers.map((t) => (
              <li key={t.daysBeforeDeparture}>
                {t.daysBeforeDeparture}+ days before departure: <strong>{t.refundPercentage}% refund</strong>
              </li>
            ))}
            {tiers[tiers.length - 1].daysBeforeDeparture > 0 && (
              <li className="text-muted-foreground">
                Less than {tiers[tiers.length - 1].daysBeforeDeparture} days before departure: no refund.
              </li>
            )}
          </ul>
        </section>
      )}
    </div>
  );
}
