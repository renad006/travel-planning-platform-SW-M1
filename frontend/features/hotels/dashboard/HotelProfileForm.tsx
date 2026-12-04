"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { api } from "@/lib/api";
import { SelectBox } from "../components/SelectBox";
import { countryName } from "../format";
import { formActions, redButton } from "../styles";
import type { City, Hotel } from "../types";
import { field } from "./fields";
import { SaveErrors, useSave } from "./use-save";

/** Edit the hotel profile (HTL-01) and its check-in and check-out times (HTL-09). */
export function HotelProfileForm({ hotel, cities }: { hotel: Hotel; cities: City[] }) {
  const { busy, errors, save } = useSave();
  const [missing, setMissing] = useState<{ name?: string; address?: string }>({});

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const text = (name: string) => String(data.get(name) ?? "").trim();
    const next = {
      name: text("name") ? undefined : "Enter the hotel name.",
      address: text("address") ? undefined : "Enter the address.",
    };
    setMissing(next);
    const city = cities.find((c) => c.cityId === text("cityId"));
    if (next.name || next.address || !city) return;

    save(
      () =>
        api.patch(`/api/hotels/${hotel._id}`, {
          name: text("name"),
          address: text("address"),
          cityId: city.cityId,
          countryCode: city.countryCode,
          description: text("description"),
          starClass: text("starClass") ? Number(text("starClass")) : undefined,
          amenities: text("amenities")
            .split(",")
            .map((a) => a.trim())
            .filter(Boolean),
          checkInTime: text("checkInTime") || undefined,
          checkOutTime: text("checkOutTime") || undefined,
        }),
      "Hotel profile saved.",
    );
  }

  return (
    <form onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
      <FormField label="Name" htmlFor="name" required error={missing.name}>
        <input id="name" name="name" maxLength={100} defaultValue={hotel.name} className={field} />
      </FormField>
      <FormField label="Address" htmlFor="address" required error={missing.address}>
        <input id="address" name="address" maxLength={200} defaultValue={hotel.address} className={field} />
      </FormField>
      <FormField label="City" htmlFor="cityId" required>
        <SelectBox id="cityId" name="cityId" defaultValue={hotel.cityId} className={field}>
          {cities.map((city) => (
            <option key={city.cityId} value={city.cityId}>
              {city.name}, {countryName(city.countryCode)}
            </option>
          ))}
        </SelectBox>
      </FormField>
      <FormField label="Star class" htmlFor="starClass">
        <SelectBox id="starClass" name="starClass" defaultValue={hotel.starClass ?? ""} className={field}>
          {!hotel.starClass && <option value="">Not set</option>}
          {[1, 2, 3, 4, 5].map((n) => (
            <option key={n} value={n}>
              {n} {n === 1 ? "star" : "stars"}
            </option>
          ))}
        </SelectBox>
      </FormField>
      <FormField label="Check-in time" htmlFor="checkInTime">
        <input id="checkInTime" name="checkInTime" type="time" defaultValue={hotel.checkInTime} className={field} />
      </FormField>
      <FormField label="Check-out time" htmlFor="checkOutTime">
        <input id="checkOutTime" name="checkOutTime" type="time" defaultValue={hotel.checkOutTime} className={field} />
      </FormField>
      <div className="sm:col-span-2">
        <FormField label="Amenities" htmlFor="amenities" hint="Separate with commas, for example: WiFi, Pool">
          <input id="amenities" name="amenities" defaultValue={hotel.amenities.join(", ")} className={field} />
        </FormField>
      </div>
      <div className="sm:col-span-2">
        <FormField label="Description" htmlFor="description">
          <textarea
            id="description"
            name="description"
            rows={4}
            maxLength={2000}
            defaultValue={hotel.description}
            className={`${field} h-auto py-2`}
          />
        </FormField>
      </div>
      <div className="flex flex-col gap-3 sm:col-span-2">
        <SaveErrors errors={errors} />
        <div className={formActions}>
          <Button type="submit" size="lg" className={`h-11 px-7 ${redButton}`} disabled={busy}>
            {busy ? "Saving…" : "Save profile"}
          </Button>
        </div>
      </div>
    </form>
  );
}
