import { SEARCH_KEYS } from "./types";

type RawParams = { [key: string]: string | string[] | undefined };

/**
 * The hotel search (city, country, dates, guests, rooms, filters, sort, page) found in a page's URL.
 * The hotel and booking pages carry it along so "Back to search" returns to the same results.
 */
export function searchFields(raw: RawParams): Record<string, string> {
  return Object.fromEntries(
    SEARCH_KEYS.flatMap((key) => {
      const value = raw[key];
      return typeof value === "string" && value ? [[key, value]] : [];
    }),
  );
}

/** Link back to the search results; an empty search when no city or country was searched. */
export function searchHref(fields: Record<string, string>): string {
  if (!fields.cityId && !fields.countryCode) return "/hotels";
  return `/hotels?${new URLSearchParams(fields)}`;
}

/** Link to a hotel's rooms that keeps the search (and so the way back to it). */
export function hotelRoomsHref(hotelId: string, fields: Record<string, string>): string {
  const query = new URLSearchParams(fields).toString();
  return `/hotels/${hotelId}${query ? `?${query}` : ""}#rooms`;
}
