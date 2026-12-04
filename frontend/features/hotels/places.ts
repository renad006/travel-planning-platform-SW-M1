import { serverGet } from "@/lib/api.server";
import { countryName } from "./format";
import type { City } from "./types";

export type Option = { value: string; label: string };

/** City and country dropdown options from the seeded cities (GEN-12). */
export async function getPlaceOptions(): Promise<{ cities: Option[]; countries: Option[] }> {
  const data = await serverGet<City[]>("/api/cities", { auth: false, revalidate: 3600 });
  const sorted = (options: Option[]) => options.sort((a, b) => a.label.localeCompare(b.label));
  return {
    cities: sorted(data.map((city) => ({ value: city.cityId, label: city.name }))),
    countries: sorted(
      [...new Set(data.map((city) => city.countryCode))].map((code) => ({ value: code, label: countryName(code) })),
    ),
  };
}
