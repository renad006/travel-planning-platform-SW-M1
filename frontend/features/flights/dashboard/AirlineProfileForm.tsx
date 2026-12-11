"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { flightsApi } from "../api";
import type { Airline } from "../types";
import { Field, FormMessage, errorMessages, inputClass } from "./ui";

/** FLT-01 (moderator side): edit the airline's name and code. */
export function AirlineProfileForm({ airline }: { airline: Airline }) {
  const router = useRouter();
  const [name, setName] = useState(airline.name);
  const [iataCode, setIataCode] = useState(airline.iataCode);
  const [fieldErrors, setFieldErrors] = useState<{ name?: string; iataCode?: string }>({});
  const [serverErrors, setServerErrors] = useState<string[] | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function submit(ev: FormEvent) {
    ev.preventDefault();
    setSuccess(null);
    setServerErrors(null);
    const n = name.trim();
    const code = iataCode.trim().toUpperCase();
    const errs: typeof fieldErrors = {};
    if (!n) errs.name = "Name is required";
    else if (n.length > 100) errs.name = "Name can be at most 100 characters";
    if (!/^[A-Z0-9]{2,3}$/.test(code)) errs.iataCode = "Code must be 2–3 letters or digits, e.g. MS";
    setFieldErrors(errs);
    if (Object.keys(errs).length) return;

    // send only what changed
    const body: { name?: string; iataCode?: string } = {};
    if (n !== airline.name) body.name = n;
    if (code !== airline.iataCode) body.iataCode = code;
    if (!body.name && !body.iataCode) {
      setSuccess("Nothing to save, no changes.");
      return;
    }

    setSaving(true);
    try {
      await flightsApi.updateAirline(airline._id, body);
      setSuccess("Airline profile saved.");
      router.refresh();
    } catch (e) {
      setServerErrors(errorMessages(e)); // e.g. 409 "An airline with this name or code already exists"
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-[1fr_10rem]">
        <Field label="Airline name" error={fieldErrors.name}>
          <input className={inputClass} value={name} maxLength={100} aria-invalid={!!fieldErrors.name} onChange={(e) => setName(e.target.value)} />
        </Field>
        <Field label="Airline code" hint="2–3 letters/digits" error={fieldErrors.iataCode}>
          <input
            className={`${inputClass} uppercase`}
            value={iataCode}
            maxLength={3}
            aria-invalid={!!fieldErrors.iataCode}
            onChange={(e) => setIataCode(e.target.value.toUpperCase())}
          />
        </Field>
      </div>
      <FormMessage errors={serverErrors} success={success} />
      <Button type="submit" className="self-start" disabled={saving}>
        {saving ? "Saving…" : "Save profile"}
      </Button>
    </form>
  );
}
