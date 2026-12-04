"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ApiError } from "@/lib/api";
import { useToast } from "@/components/ui/toast";
import {
  createAirline,
  createHotel,
  listCities,
  listCountries,
} from "../api.client";
import type { City, Country, CreateHotelInput } from "../types";

function errorMessages(e: unknown): string[] {
  if (e instanceof ApiError) {
    if (e.messages && e.messages.length > 0) return e.messages;
    return [e.error ?? "Request failed"];
  }
  return ["Something went wrong"];
}

const inputClass =
  "w-full rounded-lg border border-brand-tan bg-background px-3 py-2 text-foreground";
const labelClass = "mb-1 block text-sm font-semibold text-brand-navy";
const errClass = "mt-1 text-sm text-brand-maroon";

function ServerErrors({ messages }: { messages: string[] }) {
  if (messages.length === 0) return null;
  return (
    <ul className="rounded-lg border border-brand-maroon p-3 text-sm text-brand-maroon">
      {messages.map((m) => (
        <li key={m}>{m}</li>
      ))}
    </ul>
  );
}

function AirlineForm() {
  const toast = useToast();
  const [name, setName] = useState("");
  const [iataCode, setIataCode] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [serverErrors, setServerErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [createdName, setCreatedName] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setServerErrors([]);
    setCreatedName(null);
    const errs: Record<string, string> = {};
    if (!name.trim()) errs.name = "Name is required";
    else if (name.trim().length > 100) errs.name = "Name must be 100 characters or less";
    if (!/^[A-Za-z0-9]{2,3}$/.test(iataCode.trim()))
      errs.iataCode = "Code must be 2-3 letters or digits";
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setBusy(true);
    try {
      await createAirline({
        name: name.trim(),
        iataCode: iataCode.trim().toUpperCase(),
      });
      toast.success("Airline created");
      setCreatedName(name.trim());
      setName("");
      setIataCode("");
    } catch (err) {
      setServerErrors(errorMessages(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="max-w-xl space-y-4 rounded-xl border border-brand-tan p-6"
    >
      <div>
        <label htmlFor="al-name" className={labelClass}>
          Airline name
        </label>
        <input
          id="al-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={100}
          className={inputClass}
        />
        {fieldErrors.name && <p className={errClass}>{fieldErrors.name}</p>}
      </div>
      <div>
        <label htmlFor="al-code" className={labelClass}>
          Airline code (2-3 letters or digits)
        </label>
        <input
          id="al-code"
          value={iataCode}
          onChange={(e) => setIataCode(e.target.value)}
          maxLength={3}
          className={inputClass}
        />
        {fieldErrors.iataCode && <p className={errClass}>{fieldErrors.iataCode}</p>}
      </div>
      <ServerErrors messages={serverErrors} />
      {createdName && (
        <p className="text-sm text-brand-navy">
          {createdName} was created.{" "}
          <Link href="/dashboard/admin/moderators" className="font-semibold underline">
            Create a moderator for it
          </Link>
        </p>
      )}
      <button
        type="submit"
        disabled={busy}
        className="rounded-lg bg-brand-navy px-5 py-2 font-semibold text-background disabled:opacity-60"
      >
        {busy ? "Creating..." : "Create airline"}
      </button>
    </form>
  );
}

function HotelForm() {
  const toast = useToast();
  const [countries, setCountries] = useState<Country[] | null>(null);
  const [countriesError, setCountriesError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [countryCode, setCountryCode] = useState("");
  const [cityId, setCityId] = useState("");
  const [description, setDescription] = useState("");
  const [starClass, setStarClass] = useState("");
  const [amenities, setAmenities] = useState("");
  const [checkInTime, setCheckInTime] = useState("");
  const [checkOutTime, setCheckOutTime] = useState("");

  const [citiesFor, setCitiesFor] = useState<{
    country: string;
    list: City[];
    error?: string;
  } | null>(null);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [serverErrors, setServerErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [createdName, setCreatedName] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    listCountries()
      .then((list) => {
        if (!cancelled) setCountries(list);
      })
      .catch((e) => {
        if (!cancelled) setCountriesError(errorMessages(e)[0]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!countryCode) return;
    let cancelled = false;
    listCities(countryCode)
      .then((list) => {
        if (!cancelled) setCitiesFor({ country: countryCode, list });
      })
      .catch((e) => {
        if (!cancelled)
          setCitiesFor({ country: countryCode, list: [], error: errorMessages(e)[0] });
      });
    return () => {
      cancelled = true;
    };
  }, [countryCode]);

  const citiesReady = countryCode !== "" && citiesFor?.country === countryCode;
  const cities = citiesReady ? citiesFor!.list : [];
  const citiesError = citiesReady ? citiesFor!.error : undefined;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setServerErrors([]);
    setCreatedName(null);
    const errs: Record<string, string> = {};
    if (!name.trim()) errs.name = "Name is required";
    else if (name.trim().length > 100) errs.name = "Name must be 100 characters or less";
    if (!address.trim()) errs.address = "Address is required";
    else if (address.trim().length > 200) errs.address = "Address must be 200 characters or less";
    if (!countryCode) errs.countryCode = "Choose a country";
    if (!cityId) errs.cityId = "Choose a city";
    if (description.trim().length > 2000)
      errs.description = "Description must be 2000 characters or less";
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const body: CreateHotelInput = {
      name: name.trim(),
      address: address.trim(),
      cityId,
      countryCode,
    };
    if (description.trim()) body.description = description.trim();
    if (starClass) body.starClass = Number(starClass);
    const am = amenities
      .split(",")
      .map((a) => a.trim())
      .filter(Boolean);
    if (am.length > 0) body.amenities = am;
    if (checkInTime) body.checkInTime = checkInTime;
    if (checkOutTime) body.checkOutTime = checkOutTime;

    setBusy(true);
    try {
      await createHotel(body);
      toast.success("Hotel created");
      setCreatedName(name.trim());
      setName("");
      setAddress("");
      setCityId("");
      setDescription("");
      setStarClass("");
      setAmenities("");
      setCheckInTime("");
      setCheckOutTime("");
    } catch (err) {
      setServerErrors(errorMessages(err));
    } finally {
      setBusy(false);
    }
  }

  if (countriesError) return <p className={errClass}>{countriesError}</p>;

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="max-w-xl space-y-4 rounded-xl border border-brand-tan p-6"
    >
      <div>
        <label htmlFor="ht-name" className={labelClass}>
          Hotel name
        </label>
        <input
          id="ht-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={100}
          className={inputClass}
        />
        {fieldErrors.name && <p className={errClass}>{fieldErrors.name}</p>}
      </div>

      <div>
        <label htmlFor="ht-address" className={labelClass}>
          Address
        </label>
        <input
          id="ht-address"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          maxLength={200}
          className={inputClass}
        />
        {fieldErrors.address && <p className={errClass}>{fieldErrors.address}</p>}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label htmlFor="ht-country" className={labelClass}>
            Country
          </label>
          <select
            id="ht-country"
            value={countryCode}
            onChange={(e) => {
              setCountryCode(e.target.value);
              setCityId("");
            }}
            disabled={!countries}
            className={inputClass}
          >
            <option value="">{countries ? "Choose a country" : "Loading..."}</option>
            {(countries ?? []).map((c) => (
              <option key={c.code} value={c.code}>
                {c.name}
              </option>
            ))}
          </select>
          {fieldErrors.countryCode && <p className={errClass}>{fieldErrors.countryCode}</p>}
        </div>
        <div>
          <label htmlFor="ht-city" className={labelClass}>
            City
          </label>
          <select
            id="ht-city"
            value={cityId}
            onChange={(e) => setCityId(e.target.value)}
            disabled={!countryCode || !citiesReady}
            className={inputClass}
          >
            <option value="">
              {!countryCode
                ? "Choose a country first"
                : !citiesReady
                  ? "Loading..."
                  : "Choose a city"}
            </option>
            {cities.map((c) => (
              <option key={c.cityId} value={c.cityId}>
                {c.name}
              </option>
            ))}
          </select>
          {citiesError && <p className={errClass}>{citiesError}</p>}
          {fieldErrors.cityId && <p className={errClass}>{fieldErrors.cityId}</p>}
        </div>
      </div>

      <div>
        <label htmlFor="ht-desc" className={labelClass}>
          Description (optional)
        </label>
        <textarea
          id="ht-desc"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          maxLength={2000}
          className={inputClass}
        />
        {fieldErrors.description && <p className={errClass}>{fieldErrors.description}</p>}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label htmlFor="ht-stars" className={labelClass}>
            Star class (optional)
          </label>
          <select
            id="ht-stars"
            value={starClass}
            onChange={(e) => setStarClass(e.target.value)}
            className={inputClass}
          >
            <option value="">Not set</option>
            {[1, 2, 3, 4, 5].map((s) => (
              <option key={s} value={s}>
                {s} star{s > 1 ? "s" : ""}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="ht-amenities" className={labelClass}>
            Amenities (optional, comma separated)
          </label>
          <input
            id="ht-amenities"
            value={amenities}
            onChange={(e) => setAmenities(e.target.value)}
            placeholder="WiFi, Pool"
            className={inputClass}
          />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label htmlFor="ht-in" className={labelClass}>
            Check-in time (optional)
          </label>
          <input
            id="ht-in"
            type="time"
            value={checkInTime}
            onChange={(e) => setCheckInTime(e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="ht-out" className={labelClass}>
            Check-out time (optional)
          </label>
          <input
            id="ht-out"
            type="time"
            value={checkOutTime}
            onChange={(e) => setCheckOutTime(e.target.value)}
            className={inputClass}
          />
        </div>
      </div>

      <ServerErrors messages={serverErrors} />
      {createdName && (
        <p className="text-sm text-brand-navy">
          {createdName} was created.{" "}
          <Link href="/dashboard/admin/moderators" className="font-semibold underline">
            Create a moderator for it
          </Link>
        </p>
      )}
      <button
        type="submit"
        disabled={busy}
        className="rounded-lg bg-brand-navy px-5 py-2 font-semibold text-background disabled:opacity-60"
      >
        {busy ? "Creating..." : "Create hotel"}
      </button>
    </form>
  );
}

export default function CreateProviderForms() {
  const [tab, setTab] = useState<"airline" | "hotel">("airline");

  const tabClass = (active: boolean) =>
    `rounded-lg px-4 py-2 font-semibold ${
      active
        ? "bg-brand-navy text-background"
        : "border border-brand-navy text-brand-navy"
    }`;

  return (
    <div>
      <div className="mb-6 flex gap-2" role="tablist">
        <button
          role="tab"
          aria-selected={tab === "airline"}
          onClick={() => setTab("airline")}
          className={tabClass(tab === "airline")}
        >
          Airline
        </button>
        <button
          role="tab"
          aria-selected={tab === "hotel"}
          onClick={() => setTab("hotel")}
          className={tabClass(tab === "hotel")}
        >
          Hotel
        </button>
      </div>
      {tab === "airline" ? <AirlineForm /> : <HotelForm />}
    </div>
  );
}