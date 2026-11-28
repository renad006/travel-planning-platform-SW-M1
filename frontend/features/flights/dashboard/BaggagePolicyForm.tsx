"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { flightsApi } from "../api";
import type { Airline } from "../types";
import { Field, FormMessage, errorMessages, inputClass } from "./ui";

/** FLT-08: price per extra bag (> 0) and max extra bags per passenger (whole number >= 0). */
export function BaggagePolicyForm({ airline }: { airline: Airline }) {
  const router = useRouter();
  const [price, setPrice] = useState(airline.baggagePolicy?.extraBagPrice?.toString() ?? "");
  const [maxBags, setMaxBags] = useState(airline.baggagePolicy?.maxExtraBags?.toString() ?? "");
  const [fieldErrors, setFieldErrors] = useState<{ price?: string; maxBags?: string }>({});
  const [serverErrors, setServerErrors] = useState<string[] | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function submit(ev: FormEvent) {
    ev.preventDefault();
    setSuccess(null);
    setServerErrors(null);
    const p = Number(price);
    const m = Number(maxBags);
    const errs: typeof fieldErrors = {};
    if (price.trim() === "" || !Number.isFinite(p) || p <= 0) errs.price = "Enter a price greater than 0";
    else if (Math.round(p * 100) !== p * 100) errs.price = "Use at most 2 decimals";
    if (maxBags.trim() === "" || !Number.isInteger(m) || m < 0) errs.maxBags = "Enter a whole number, 0 or more";
    setFieldErrors(errs);
    if (Object.keys(errs).length) return;

    setSaving(true);
    try {
      await flightsApi.setBaggagePolicy(airline._id, { extraBagPrice: p, maxExtraBags: m });
      setSuccess("Baggage policy saved.");
      router.refresh();
    } catch (e) {
      setServerErrors(errorMessages(e));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Price per extra bag" hint="Platform currency (USD)" error={fieldErrors.price}>
          <input
            type="number"
            min={0.01}
            step={0.01}
            className={inputClass}
            value={price}
            aria-invalid={!!fieldErrors.price}
            onChange={(e) => setPrice(e.target.value)}
          />
        </Field>
        <Field label="Max extra bags per passenger" hint="0 = extra bags cannot be bought" error={fieldErrors.maxBags}>
          <input
            type="number"
            min={0}
            step={1}
            className={inputClass}
            value={maxBags}
            aria-invalid={!!fieldErrors.maxBags}
            onChange={(e) => setMaxBags(e.target.value)}
          />
        </Field>
      </div>
      <p className="text-xs text-muted-foreground">
        Free bags and the max weight per bag are set per cabin on each flight. Extra bags follow the cabin&apos;s max weight.
      </p>
      <FormMessage errors={serverErrors} success={success} />
      <Button type="submit" className="self-start" disabled={saving}>
        {saving ? "Saving…" : "Save baggage policy"}
      </Button>
    </form>
  );
}
