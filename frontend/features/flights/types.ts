// Types for the Airlines & Flights backend (Member 2).
// NOTE: flights list endpoints return { data, page, limit, total, totalPages } (not { items }).

export type FlightStatus = "Scheduled" | "Cancelled" | "Departed";

export type CabinClass = "Economy" | "Premium Economy" | "Business" | "First";
export const CABIN_CLASSES: CabinClass[] = ["Economy", "Premium Economy", "Business", "First"];

export type SortBy = "price" | "duration" | "departureTime";
export type SortOrder = "asc" | "desc";

/** GEN-06: every flight time comes as UTC + local ISO + the airport's IANA time zone. */
export interface TimeView {
  utc: string;
  local: string;
  timeZone: string;
}

export interface AirportRef {
  iataCode: string;
  name: string | null;
  timeZone: string;
}

export interface Airport {
  _id: string;
  iataCode: string;
  name: string;
  cityId: string;
  countryCode: string;
  timeZone: string;
}

export interface PageOf<T> {
  data: T[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  /** "No flights found" when a search returns nothing. */
  message?: string;
}

export interface AirlineSummary {
  _id: string;
  name: string;
  iataCode: string;
  logoUrl?: string;
}

export interface BaggagePolicy {
  extraBagPrice: number;
  maxExtraBags: number;
}

export interface CancellationTier {
  daysBeforeDeparture: number;
  refundPercentage: number;
}

export interface Airline extends AirlineSummary {
  isActive: boolean;
  baggagePolicy?: BaggagePolicy | null;
  cancellationPolicy: CancellationTier[];
}

/** One cabin in search results. totalPrice = all passengers (infants pay 10%), no baggage. */
export interface SearchCabin {
  cabinId: string;
  cabinClass: CabinClass;
  price: number;
  availableSeats: number;
  freeBags: number;
  maxWeightKg: number;
  totalPrice: number;
}

export interface SearchFlight {
  _id: string;
  flightNumber: string;
  status: FlightStatus;
  airline: AirlineSummary;
  origin: AirportRef;
  destination: AirportRef;
  departure: TimeView;
  arrival: TimeView;
  durationMinutes: number;
  minPrice: number;
  cabins: SearchCabin[];
}

export interface SearchResponse {
  outbound: PageOf<SearchFlight>;
  return: PageOf<SearchFlight> | null;
}

/** One cabin on the details page and in the airline dashboard. */
export interface FlightCabin {
  cabinId: string;
  cabinClass: CabinClass;
  price: number;
  totalSeats: number;
  availableSeats: number;
  freeBags: number;
  maxWeightKg: number;
}

export interface FlightDetails {
  _id: string;
  flightNumber: string;
  status: FlightStatus;
  airline: AirlineSummary;
  origin: AirportRef;
  destination: AirportRef;
  departure: TimeView;
  arrival: TimeView;
  durationMinutes: number;
  hasBookings: boolean;
  cabins: FlightCabin[];
  baggagePolicy: BaggagePolicy | null;
  cancellationPolicy: CancellationTier[];
}

/** GET /api/airlines/:id/flights (airline dashboard). */
export interface AirlineFlight {
  _id: string;
  flightNumber: string;
  status: FlightStatus;
  origin: AirportRef;
  destination: AirportRef;
  departure: TimeView;
  arrival: TimeView;
  durationMinutes: number;
  hasBookings: boolean;
  cabins: FlightCabin[];
}

export interface FlightBookingRow {
  bookingReference: string;
  passengerNames: string[];
  cabinClass: CabinClass;
  seats: number;
  status: "Confirmed" | "Cancelled" | "Completed";
}

export interface FlightBookingsResponse {
  flightId: string;
  flightNumber: string;
  seatsRemaining: { cabinClass: CabinClass; totalSeats: number; availableSeats: number }[];
  bookings: PageOf<FlightBookingRow>;
}

/** Everything the search page keeps in the URL (FLT-11, FLT-12, FLT-15). */
export interface FlightSearchParams {
  origin: string;
  destination: string;
  departureDate: string;
  returnDate?: string;
  adults: number;
  children: number;
  infants: number;
  cabinClass?: CabinClass;
  minPrice?: number;
  maxPrice?: number;
  airlineId?: string;
  sortBy?: SortBy;
  sortOrder?: SortOrder;
  page?: number;
}
