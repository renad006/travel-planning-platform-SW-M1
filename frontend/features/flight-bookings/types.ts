// Types for the Flight Bookings backend (Member 3: FLT-19 to FLT-26).
// Shapes follow backend/src/flight-bookings/flight-bookings.view.ts.
import type { CabinClass } from "@/features/flights/types";

/** GEN-11 lifecycle. */
export type FlightBookingStatus = "pending_payment" | "confirmed" | "completed" | "expired" | "cancelled";

export type PassengerType = "adult" | "child" | "infant";
export type TripType = "one_way" | "round_trip";
export type BookingGroup = "upcoming" | "past" | "cancelled";

/** One flight leg of the request. */
export interface FlightLegInput {
  flightId: string;
  cabinClass: CabinClass;
}

/** FLT-19: what the user types for each passenger. */
export interface PassengerInput {
  type: PassengerType;
  fullName: string;
  dateOfBirth: string; // YYYY-MM-DD
  passportNumber: string;
  extraBags: number;
  extraBagWeightKg: number;
}

/** Body of POST /api/flight-bookings (summary) and POST /api/flight-bookings/hold. */
export interface CreateFlightBookingBody {
  outbound: FlightLegInput;
  return?: FlightLegInput;
  passengers: PassengerInput[];
}

export interface BookingAirport {
  iataCode: string;
  name: string | null;
  timeZone: string;
}

export interface SegmentView {
  direction: "outbound" | "return";
  flightId: string;
  flightNumber: string;
  cabinClass: CabinClass;
  origin: BookingAirport;
  destination: BookingAirport;
  departureTime: string;
  departureLocal: string;
  arrivalTime: string;
  arrivalLocal: string;
  durationMinutes: number;
  farePerSeat: number;
  fareSubtotal: number;
}

export interface PassengerView {
  id?: string;
  type: PassengerType;
  fullName: string;
  dateOfBirth: string;
  passportNumber: string;
  extraBags: number;
  extraBagWeightKg: number;
  fare: number;
  baggageFee: number;
}

export interface PricingView {
  currency: string;
  fareTotal: number;
  baggageTotal: number;
  totalPrice: number;
}

/** The airline policies saved on the booking when it was made. */
export interface PoliciesSnapshot {
  cancellationTiers: { daysBeforeDeparture: number; refundPercentage: number }[];
  extraBagPrice: number;
  maxExtraBags: number;
}

/** POST /api/flight-bookings: priced summary, nothing reserved (FLT-21). */
export interface BookingQuote {
  tripType: TripType;
  segments: SegmentView[];
  passengers: PassengerView[];
  seatCount: number;
  pricing: PricingView;
  policies: PoliciesSnapshot | null;
  holdMinutes: number;
}

/** A stored booking (hold response, list item, detail). */
export interface FlightBooking {
  id: string;
  reference: string | null;
  eTicketNumber: string | null;
  status: FlightBookingStatus;
  tripType: TripType;
  airlineId: string;
  segments: SegmentView[];
  passengers: PassengerView[];
  seatCount: number;
  pricing: PricingView;
  holdExpiresAt: string | null;
  secondsUntilHoldExpiry: number | null;
  policies: PoliciesSnapshot | null;
  policiesAcceptedAt: string | null;
  paymentId: string | null;
  confirmedAt: string | null;
  cancellation: {
    cancelledAt: string;
    cancelledBy: "user" | "airline" | null;
    reason: string | null;
    refundPercentage: number | null;
    refundAmount: number | null;
    refundId: string | null;
  } | null;
  createdAt: string | null;
  /** FLT-27: a change to a dearer flight waiting for payment (null if none). */
  pendingChange?: PendingChange | null;
  /** FLT-27: changes already applied, oldest first. */
  changes?: ChangeRecord[];
}

/** GET /api/flight-bookings/:id/cancellation-preview (FLT-26). Changes nothing. */
export interface CancellationPreview {
  reference: string | null;
  paidAmount: number;
  refundPercent: number;
  refundAmount: number;
  daysRemaining: number;
  currency: string;
}

// ---------------------------------------------------------------- FLT-27 change flight (bonus)

export type SegmentDirection = "outbound" | "return";

/** A change to a dearer flight, waiting for the price difference to be paid. */
export interface PendingChange {
  changeId: string;
  direction: SegmentDirection;
  fromFlightNumber: string;
  toFlightNumber: string;
  amountDue: number;
  currency: string;
  holdExpiresAt: string;
  secondsUntilExpiry: number;
}

/** A change that was applied. */
export interface ChangeRecord {
  at: string;
  direction: SegmentDirection;
  fromFlightNumber: string;
  toFlightNumber: string;
  fareDirection: "pay" | "refund" | "none";
  refundAmount: number;
  amountPaid: number;
}

export interface FareDifference {
  amount: number;
  direction: "pay" | "refund" | "none";
}

export interface ChangeOption {
  flightId: string;
  flightNumber: string;
  originAirport: string;
  destinationAirport: string;
  departureTime: string;
  arrivalTime: string;
  departureLocalDate: string;
  cabinClass: CabinClass;
  farePerSeat: number | null;
  seatsLeft: number;
  newFareSubtotal: number;
  fareDifference: FareDifference;
  canChange: boolean;
  reason?: string;
}

/** GET /api/flight-bookings/:id/change-options */
export interface ChangeOptions {
  bookingId: string;
  segment: SegmentDirection;
  currency: string;
  current: {
    flightNumber: string;
    originAirport: string;
    destinationAirport: string;
    departureTime: string;
    arrivalTime: string;
    cabinClass: CabinClass;
    fareSubtotal: number;
  };
  options: ChangeOption[];
}

// ---------------------------------------------------------------- FLT-28 seat selection (bonus)

export type SeatStatus = "available" | "taken" | "yours";

/** GET /api/flight-bookings/:id/seat?segment= */
export interface SeatMap {
  bookingId: string;
  segment: SegmentDirection;
  flightNumber: string;
  cabinClass: CabinClass;
  departureTime: string;
  /** After this moment seats can no longer be chosen or changed. */
  seatChangesClosedAt: string;
  locked: boolean;
  maxPicksPerPassenger: number;
  columns: string[];
  aisleAfter: string[];
  rows: { row: number; seats: { seat: string; status: SeatStatus }[] }[];
  passengers: {
    index: number;
    fullName: string;
    type: PassengerType;
    needsSeat: boolean;
    seat: string | null;
    seatSource: "chosen" | "auto" | null;
    picksLeft: number;
  }[];
}

/** PATCH /api/flight-bookings/:id/seat */
export interface SeatChoice {
  bookingId: string;
  segment: SegmentDirection;
  passengerIndex: number;
  passengerName: string;
  seat: string;
  picksLeft: number;
}
