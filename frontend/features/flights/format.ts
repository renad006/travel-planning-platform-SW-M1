import type { CancellationTier, TimeView } from "./types";

// GEN-06: flight times are always shown in the AIRPORT's time zone, never the browser's.
// TODO: switch to Member 1's shared formatInZone() once it is merged.

const PLATFORM_CURRENCY = "USD"; // PAY-04: one platform currency (FlightBooking default)

export function formatLocalTime(t: TimeView): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: t.timeZone,
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(t.utc));
}

export function formatLocalDate(t: TimeView): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: t.timeZone,
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(t.utc));
}

/** "Mon, 22 Dec 2026, 10:00 (Africa/Cairo)" */
export function formatLocalDateTime(t: TimeView): string {
  return `${formatLocalDate(t)}, ${formatLocalTime(t)} (${t.timeZone})`;
}

export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h > 0 ? `${h}h ${m.toString().padStart(2, "0")}m` : `${m}m`;
}

export function formatMoney(amount: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: PLATFORM_CURRENCY }).format(amount);
}

/** Today's date as YYYY-MM-DD (for <input type="date" min=...>). */
export function todayIso(): string {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mm}-${dd}`;
}

/**
 * FLT-09 rule in words: the highest tier whose threshold is <= days left applies,
 * and below the lowest tier there is no refund.
 */
export function describeTiers(tiers: CancellationTier[]): string[] {
  const sorted = [...tiers].sort((a, b) => b.daysBeforeDeparture - a.daysBeforeDeparture);
  if (sorted.length === 0) return ["No refund if you cancel this flight."];
  const lines = sorted.map((t, i) => {
    const day = t.daysBeforeDeparture === 1 ? "day" : "days";
    const upper = i === 0 ? "" : ` (up to ${sorted[i - 1].daysBeforeDeparture - 1} days)`;
    return `${t.daysBeforeDeparture} ${day} or more before departure${upper}: ${t.refundPercentage}% refund`;
  });
  const lowest = sorted[sorted.length - 1].daysBeforeDeparture;
  if (lowest > 0) lines.push(`Less than ${lowest} ${lowest === 1 ? "day" : "days"} before departure: no refund`);
  return lines;
}
