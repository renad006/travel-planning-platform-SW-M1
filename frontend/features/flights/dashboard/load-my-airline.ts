// Server-only helper for the airline dashboard pages (dynamic SSR).
import { redirect } from "next/navigation";
import { ApiError } from "@/lib/api";
import { serverGet } from "@/lib/api.server";
import type { User } from "@/lib/types";
import type { Airline } from "../types";

export type MyAirline =
  | { ok: true; user: User; airline: Airline }
  | { ok: false; user: User; problem: string };

/**
 * Loads the logged-in moderator and THEIR airline (from assignedProviderId).
 * Route protection (proxy.ts) is only UX; the backend still checks ownership on every call.
 */
export async function loadMyAirline(returnTo: string): Promise<MyAirline> {
  let user: User;
  try {
    user = await serverGet<User>("/api/auth/me");
  } catch (e) {
    if (e instanceof ApiError && e.statusCode === 401) redirect(`/login?returnTo=${encodeURIComponent(returnTo)}`);
    throw e;
  }

  if (user.role !== "airline_moderator" || user.assignedProviderType !== "airline" || !user.assignedProviderId) {
    return { ok: false, user, problem: "This dashboard is only for airline moderators with an assigned airline." };
  }

  try {
    const airline = await serverGet<Airline>(`/api/airlines/${user.assignedProviderId}`);
    return { ok: true, user, airline };
  } catch (e) {
    if (e instanceof ApiError && e.statusCode === 404) {
      return { ok: false, user, problem: "Your assigned airline was not found. Please contact an admin." };
    }
    throw e;
  }
}
