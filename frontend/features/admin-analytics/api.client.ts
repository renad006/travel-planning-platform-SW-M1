import { api } from "@/lib/api";
import type { AnalyticsFilters, ProviderAnalytics } from "./types";

/** BON-01: bookings and revenue per provider for a period (both dates optional, inclusive). */
export function getAnalytics(filters: AnalyticsFilters): Promise<ProviderAnalytics[]> {
  const q = new URLSearchParams();
  if (filters.from) q.set("from", `${filters.from}T00:00:00.000Z`);
  if (filters.to) q.set("to", `${filters.to}T23:59:59.999Z`);
  const qs = q.toString();
  return api.get<ProviderAnalytics[]>(`/api/admin/analytics${qs ? `?${qs}` : ""}`);
}