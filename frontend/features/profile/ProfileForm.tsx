"use client";

import { useEffect, useState, type FormEvent } from "react";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { User } from "@/lib/types";
import { FormField } from "@/components/ui/form-field";
import { LoadingState } from "@/components/ui/loading-state";
import { useToast } from "@/components/ui/toast";
import { ErrorList } from "@/features/auth/ui";

type CurrencyList = { base: string; rateDate: string; stale: boolean; currencies: string[] };
type Errors = { name?: string; phone?: string; currency?: string; general?: string[] };

const INPUT =
  "w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none transition focus:ring-2 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-60";

const PHONE_RE = /^\+?[0-9]{7,15}$/;
const CURRENCY_RE = /^[A-Z]{3}$/;

function mapMessages(messages: string[]): Errors {
  const errors: Errors = {};
  for (const message of messages) {
    const m = message.toLowerCase();
    if (m.includes("name")) {
      errors.name = errors.name ?? message;
    } else if (m.includes("phone")) {
      errors.phone = errors.phone ?? message;
    } else if (m.includes("currency")) {
      errors.currency = errors.currency ?? message;
    } else {
      (errors.general ??= []).push(message);
    }
  }
  return errors;
}

export default function ProfileForm() {
  const { user, loading } = useAuth();
  if (loading || !user) return <LoadingState />;
  return <ProfileFields user={user} />;
}

function ProfileFields({ user }: { user: User }) {
  const toast = useToast();
  const { refresh } = useAuth();

  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone ?? "");
  const [currency, setCurrency] = useState(user.preferredCurrency);
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const [currencies, setCurrencies] = useState<string[] | null>(null);
  const [listFailed, setListFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    api
      .get<CurrencyList>("/api/fx-rates/currencies")
      .then((res) => {
        if (!cancelled) setCurrencies(res.currencies);
      })
      .catch(() => {
        // 503 when no exchange rates were fetched yet: fall back to a plain 3-letter input
        if (!cancelled) setListFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const options = currencies
    ? currencies.includes(user.preferredCurrency)
      ? currencies
      : [user.preferredCurrency, ...currencies]
    : [];

  const dirty =
    name.trim() !== user.name ||
    phone.trim() !== (user.phone ?? "") ||
    currency.trim().toUpperCase() !== user.preferredCurrency;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (submitting) return;

    const next: Errors = {};
    const trimmedName = name.trim();
    const trimmedPhone = phone.trim();
    const code = currency.trim().toUpperCase();

    if (!trimmedName) next.name = "Name is required";
    else if (trimmedName.length > 100) next.name = "Name must be at most 100 characters";

    if (trimmedPhone && !PHONE_RE.test(trimmedPhone)) {
      next.phone = "Phone must be 7 to 15 digits, optionally starting with +";
    } else if (!trimmedPhone && user.phone) {
      next.phone = "Enter a phone number. An existing number can be changed but not removed.";
    }

    if (!CURRENCY_RE.test(code)) next.currency = "Currency must be a 3-letter code";

    if (next.name || next.phone || next.currency) {
      setErrors(next);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      await api.patch<User>("/api/users/me", {
        name: trimmedName,
        preferredCurrency: code,
        ...(trimmedPhone ? { phone: trimmedPhone } : {}),
      });
      await refresh();
      toast.success("Profile updated");
    } catch (err) {
      if (err instanceof ApiError) setErrors(mapMessages(err.messages));
      else setErrors({ general: ["Something went wrong. Please try again."] });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      <ErrorList messages={errors.general ?? []} />

      <FormField label="Name" htmlFor="name" error={errors.name} required>
        <input
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={100}
          autoComplete="name"
          className={INPUT}
        />
      </FormField>

      <FormField label="Email" htmlFor="email" hint="Your email cannot be changed.">
        <input id="email" value={user.email} readOnly disabled className={INPUT} />
      </FormField>

      <FormField
        label="Phone"
        htmlFor="phone"
        error={errors.phone}
        hint="7 to 15 digits, optionally starting with +"
      >
        <input
          id="phone"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          inputMode="tel"
          autoComplete="tel"
          className={INPUT}
        />
      </FormField>

      <FormField
        label="Preferred currency"
        htmlFor="currency"
        error={errors.currency}
        hint={
          listFailed
            ? "The currency list is unavailable right now. Type a 3-letter code, for example EUR."
            : undefined
        }
      >
        {listFailed ? (
          <input
            id="currency"
            value={currency}
            onChange={(e) => setCurrency(e.target.value.toUpperCase())}
            maxLength={3}
            className={INPUT}
          />
        ) : (
          <select
            id="currency"
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            disabled={!currencies}
            className={INPUT}
          >
            {(currencies ? options : [currency]).map((code) => (
              <option key={code} value={code}>
                {code}
              </option>
            ))}
          </select>
        )}
      </FormField>

      <button
        type="submit"
        disabled={submitting || !dirty}
        className="w-full rounded-full bg-brand-maroon px-4 py-3 text-sm font-semibold text-primary-foreground shadow-md transition hover:-translate-y-0.5 hover:shadow-lg hover:brightness-125 disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? "Saving..." : "Save changes"}
      </button>
    </form>
  );
}