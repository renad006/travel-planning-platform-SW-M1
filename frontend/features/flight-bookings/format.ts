import { formatInZone } from "@/lib/format";
import type { FlightBookingStatus, PassengerType, SegmentView } from "./types";

/** PAY-04: single platform currency (backend default). Booking responses carry their own `currency`. */
export const PLATFORM_CURRENCY = "USD";

/** GEN-06: a segment time in its airport's own time zone. */
export function segmentTime(utc: string, timeZone: string): string {
  return formatInZone(utc, timeZone);
}

export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h ? `${h}h ${String(m).padStart(2, "0")}m` : `${m}m`;
}

export function routeLabel(segments: SegmentView[]): string {
  const out = segments[0];
  if (!out) return "Flight";
  const arrow = segments.length > 1 ? "⇄" : "→";
  return `${out.origin.iataCode} ${arrow} ${out.destination.iataCode}`;
}

/** GEN-11 labels. */
export const STATUS_LABEL: Record<FlightBookingStatus, string> = {
  pending_payment: "Pending Payment",
  confirmed: "Confirmed",
  completed: "Completed",
  expired: "Expired",
  cancelled: "Cancelled",
};

/** Colors for the labels the shared StatusBadge has no style for. */
export const STATUS_CLASS: Partial<Record<FlightBookingStatus, string>> = {
  pending_payment: "bg-brand-coffee text-white",
  expired: "bg-brand-steel/20 text-brand-navy",
};

export function passengerCounts(types: PassengerType[]): string {
  const n = (t: PassengerType) => types.filter((x) => x === t).length;
  const parts = [
    n("adult") && `${n("adult")} adult${n("adult") === 1 ? "" : "s"}`,
    n("child") && `${n("child")} child${n("child") === 1 ? "" : "ren"}`,
    n("infant") && `${n("infant")} infant${n("infant") === 1 ? "" : "s"}`,
  ];
  return parts.filter(Boolean).join(", ");
}
