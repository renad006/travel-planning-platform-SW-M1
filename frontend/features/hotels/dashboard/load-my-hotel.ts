import type { User } from "@/lib/types";
import { getHotel } from "../getHotel";
import { getMine } from "../reservations";
import type { Hotel } from "../types";

/** The signed-in moderator's own hotel, or why there is none. The backend checks ownership on every change. */
export async function loadMyHotel(returnTo: string): Promise<{ hotel: Hotel } | { problem: string }> {
  const user = await getMine<User>("/api/auth/me", returnTo);
  if (user.assignedProviderType !== "hotel" || !user.assignedProviderId) {
    return { problem: "This dashboard is only for hotel moderators with an assigned hotel." };
  }
  return { hotel: await getHotel(user.assignedProviderId) };
}
