import { CABIN_CLASSES, type CabinClass, type FlightSearchParams, type SortBy, type SortOrder } from "./types";

type RawParams = Record<string, string | string[] | undefined>;

const SORT_BY: SortBy[] = ["price", "duration", "departureTime"];
const SORT_ORDER: SortOrder[] = ["asc", "desc"];

function one(v: string | string[] | undefined): string | undefined {
  const s = Array.isArray(v) ? v[0] : v;
  return s === undefined || s === "" ? undefined : s;
}

function int(v: string | undefined, fallback: number): number {
  const n = v === undefined ? NaN : Number(v);
  return Number.isInteger(n) ? n : fallback;
}

function num(v: string | undefined): number | undefined {
  const n = v === undefined ? NaN : Number(v);
  return Number.isFinite(n) ? n : undefined;
}

/** Reads the URL. Returns null when the required fields are missing (no search yet). */
export function parseSearchParams(raw: RawParams): FlightSearchParams | null {
  const origin = one(raw.origin)?.toUpperCase();
  const destination = one(raw.destination)?.toUpperCase();
  const departureDate = one(raw.departureDate);
  if (!origin || !destination || !departureDate) return null;

  const cabin = one(raw.cabinClass);
  const sortBy = one(raw.sortBy);
  const sortOrder = one(raw.sortOrder);

  return {
    origin,
    destination,
    departureDate,
    returnDate: one(raw.returnDate),
    adults: int(one(raw.adults), 1),
    children: int(one(raw.children), 0),
    infants: int(one(raw.infants), 0),
    cabinClass: CABIN_CLASSES.includes(cabin as CabinClass) ? (cabin as CabinClass) : undefined,
    minPrice: num(one(raw.minPrice)),
    maxPrice: num(one(raw.maxPrice)),
    airlineId: one(raw.airlineId),
    sortBy: SORT_BY.includes(sortBy as SortBy) ? (sortBy as SortBy) : undefined,
    sortOrder: SORT_ORDER.includes(sortOrder as SortOrder) ? (sortOrder as SortOrder) : undefined,
    page: int(one(raw.page), 1),
  };
}

/** Same object as query params for lib/api (empty values are dropped by lib/api). */
export function toApiParams(p: Partial<FlightSearchParams>): Record<string, string | number | undefined> {
  return {
    origin: p.origin,
    destination: p.destination,
    departureDate: p.departureDate,
    returnDate: p.returnDate,
    adults: p.adults,
    children: p.children,
    infants: p.infants,
    cabinClass: p.cabinClass,
    minPrice: p.minPrice,
    maxPrice: p.maxPrice,
    airlineId: p.airlineId,
    sortBy: p.sortBy,
    sortOrder: p.sortOrder,
    page: p.page,
  };
}

/** Query string for /flights?... (FLT-15: changing one filter keeps all the others). */
export function toQueryString(p: Partial<FlightSearchParams>): string {
  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries(toApiParams(p))) {
    if (value !== undefined && value !== null && value !== "") qs.set(key, String(value));
  }
  return qs.toString();
}

/** Passenger part only, passed on to the details page and to Member 3's booking wizard. */
export function passengerQuery(p: Pick<FlightSearchParams, "adults" | "children" | "infants">): string {
  return new URLSearchParams({
    adults: String(p.adults),
    children: String(p.children),
    infants: String(p.infants),
  }).toString();
}
