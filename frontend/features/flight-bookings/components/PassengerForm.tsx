"use client";

import { FormField } from "@/components/ui/form-field";
import { formatMoney } from "@/lib/format";
import { PASSENGER_LABEL, type BaggageRules, type PassengerErrors } from "../passengers";
import { card, heading, input, muted } from "../styles";
import type { PassengerInput } from "../types";

type Props = {
  index: number;
  value: PassengerInput;
  errors: PassengerErrors;
  baggage: BaggageRules;
  freeBags: number;
  currency: string;
  /** Latest allowed date of birth (the departure date). */
  maxDob: string;
  onChange: (next: PassengerInput) => void;
};

/** FLT-19: one passenger's details and optional extra baggage. */
export function PassengerForm({ index, value, errors, baggage, freeBags, currency, maxDob, onChange }: Props) {
  const id = (field: string) => `p${index}-${field}`;
  const set = <K extends keyof PassengerInput>(key: K, v: PassengerInput[K]) => onChange({ ...value, [key]: v });
  const maxBags = baggage.policy?.maxExtraBags ?? 0;

  return (
    <fieldset className={card}>
      <legend className="sr-only">Passenger {index + 1}</legend>
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h3 className={heading}>Passenger {index + 1}</h3>
        <span className="rounded-full bg-brand-tan/40 px-3 py-1 text-xs font-medium text-brand-navy">
          {PASSENGER_LABEL[value.type]}
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <FormField label="Full name (as on passport)" htmlFor={id("name")} error={errors.fullName} required>
            <input
              id={id("name")}
              className={input}
              value={value.fullName}
              onChange={(e) => set("fullName", e.target.value)}
              aria-invalid={!!errors.fullName}
              autoComplete={index === 0 ? "name" : "off"}
              maxLength={100}
            />
          </FormField>
        </div>
        <FormField label="Date of birth" htmlFor={id("dob")} error={errors.dateOfBirth} required>
          <input
            id={id("dob")}
            type="date"
            className={input}
            value={value.dateOfBirth}
            max={maxDob}
            onChange={(e) => set("dateOfBirth", e.target.value)}
            aria-invalid={!!errors.dateOfBirth}
          />
        </FormField>
        <FormField
          label="Passport / ID number"
          htmlFor={id("passport")}
          error={errors.passportNumber}
          hint="4-20 letters or digits"
          required
        >
          <input
            id={id("passport")}
            className={`${input} uppercase`}
            value={value.passportNumber}
            onChange={(e) => set("passportNumber", e.target.value)}
            aria-invalid={!!errors.passportNumber}
            maxLength={20}
            autoComplete="off"
          />
        </FormField>
      </div>

      <div className="mt-5 border-t border-border pt-4">
        <p className="text-sm font-medium text-foreground">Baggage</p>
        <p className={muted}>
          {freeBags} free bag{freeBags === 1 ? "" : "s"} included, up to {baggage.maxWeightKg} kg each.
        </p>
        {maxBags > 0 && baggage.policy ? (
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            <FormField
              label="Extra bags"
              htmlFor={id("bags")}
              error={errors.extraBags}
              hint={`${formatMoney(baggage.policy.extraBagPrice, currency)} per bag, max ${maxBags}`}
            >
              <select
                id={id("bags")}
                className={input}
                value={value.extraBags}
                onChange={(e) => {
                  const bags = Number(e.target.value);
                  onChange({ ...value, extraBags: bags, extraBagWeightKg: bags === 0 ? 0 : value.extraBagWeightKg });
                }}
                aria-invalid={!!errors.extraBags}
              >
                {Array.from({ length: maxBags + 1 }, (_, n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </FormField>
            {value.extraBags > 0 && (
              <FormField
                label="Total weight of extra bags (kg)"
                htmlFor={id("weight")}
                error={errors.extraBagWeightKg}
                hint={`Up to ${value.extraBags * baggage.maxWeightKg} kg`}
                required
              >
                <input
                  id={id("weight")}
                  type="number"
                  inputMode="decimal"
                  min={0.1}
                  step={0.1}
                  max={value.extraBags * baggage.maxWeightKg}
                  className={input}
                  value={value.extraBagWeightKg || ""}
                  onChange={(e) => set("extraBagWeightKg", Number(e.target.value))}
                  aria-invalid={!!errors.extraBagWeightKg}
                />
              </FormField>
            )}
          </div>
        ) : (
          <p className={`${muted} mt-1`}>This airline does not sell extra bags.</p>
        )}
      </div>
    </fieldset>
  );
}
