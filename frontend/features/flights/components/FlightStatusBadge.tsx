import type { FlightStatus } from "../types";

// FLT-30. TODO: replace with Member 1's shared <StatusBadge/> once it is merged.
const STYLES: Record<FlightStatus, string> = {
  Scheduled: "bg-primary text-primary-foreground",
  Cancelled: "bg-destructive text-destructive-foreground",
  Departed: "bg-muted text-muted-foreground",
};

export function FlightStatusBadge({ status }: { status: FlightStatus }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${STYLES[status]}`}>{status}</span>
  );
}
