
import type { Paginated } from "@/lib/types";

export type FavouriteType = "hotel" | "itinerary";

export interface FavouriteHotel {
  id: string;
  name: string;
  address: string;
  cityId: string;
  countryCode: string;
  starClass: number | null;
  avgRating: number | null;
  ratingCount: number;
  photo: string | null;
}

export interface FavouriteItinerary {
  id: string;
  title: string;
  countries: string[];
  startDate: string;
  daysCount: number;
}

export interface Favourite {
  favouriteId: string;
  type: FavouriteType;
  savedAt: string;
  hotel?: FavouriteHotel;
  itinerary?: FavouriteItinerary;
}

export type PaginatedFavourites = Paginated<Favourite>;

export interface FavouriteQuery {
  page?: number;
  limit?: number;
  type?: FavouriteType;
}
