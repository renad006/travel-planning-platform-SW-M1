
import { api } from "@/lib/api";
import type {
  Favourite,
  FavouriteQuery,
  FavouriteType,
  PaginatedFavourites,
} from "./types";

export async function getFavourites(
  params: FavouriteQuery = {},
): Promise<PaginatedFavourites> {
 return api.get<PaginatedFavourites>("/api/favourites", {
  params: { ...params },
});
}

export async function addFavourite(
  type: FavouriteType,
  targetId: string,
): Promise<Favourite> {
  return api.post<Favourite>("/api/favourites", {
    type,
    targetId,
  });
}

export async function removeFavourite(
  favouriteId: string,
): Promise<{ removed: boolean }> {
  return api.delete<{ removed: boolean }>(
    `/api/favourites/${encodeURIComponent(favouriteId)}`,
  );
}

