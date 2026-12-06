import { StatusBadge } from "@/components/ui/status-badge";
import type { FlightStatus } from "../types";

// FLT-30: Member 1's shared StatusBadge. "Scheduled" and "Departed" are not in its colour map,
// so they get their own brand colours here (Cancelled already uses the shared maroon).
const EXTRA: Partial<Record<FlightStatus, string>> = {
  Scheduled: "bg-brand-navy text-white",
  Departed: "bg-brand-steel text-white",
};

export function FlightStatusBadge({ status }: { status: FlightStatus }) {
  return <StatusBadge status={status} className={EXTRA[status]} />;
}
