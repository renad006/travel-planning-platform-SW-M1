import { StatusBadge } from "@/components/ui/status-badge";
import { STATUS_CLASS, STATUS_LABEL } from "../format";
import type { FlightBookingStatus } from "../types";

/** GEN-11: Pending Payment, Confirmed, Completed, Expired, Cancelled. */
export function BookingStatusBadge({ status }: { status: FlightBookingStatus }) {
  return <StatusBadge status={STATUS_LABEL[status] ?? status} className={STATUS_CLASS[status]} />;
}
