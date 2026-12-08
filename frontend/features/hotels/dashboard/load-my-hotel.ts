import { ApiError } from "@/lib/api";
import type { User } from "@/lib/types";
import { getHotel } from "../getHotel";
import { getMine } from "../reservations";
import type { Hotel } from "../types";

/** The public profile hides deactivated hotels (404), so the moderator gets this instead of "page not found" (ACC-15). */
export const DEACTIVATED_MESSAGE =
  "Your hotel has been deactivated by an admin, so guests can't find or book it. Existing reservations are still valid. Contact an admin to reactivate it.";

/** The signed-in moderator's own hotel, or why there is none. The backend checks ownership on every change. */
export async function loadMyHotel(returnTo: string): Promise<{ hotel: Hotel } | { problem: string }> {
  const user = await getMine<User>("/api/auth/me", returnTo);
  if (user.assignedProviderType !== "hotel" || !user.assignedProviderId) {
    return { problem: "This dashboard is only for hotel moderators with an assigned hotel." };
  }
  try {
    return { hotel: await getHotel(user.assignedProviderId, { throwIfMissing: true }) };
  } catch (error) {
    if (error instanceof ApiError && error.statusCode === 404) return { problem: DEACTIVATED_MESSAGE };
    throw error;
  }
}
