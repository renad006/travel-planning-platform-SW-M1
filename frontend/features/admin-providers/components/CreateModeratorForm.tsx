"use client";

import { useEffect, useState } from "react";
import { ApiError } from "@/lib/api";
import { ErrorState } from "@/components/ui/error-state";
import { LoadingState } from "@/components/ui/loading-state";
import { useToast } from "@/components/ui/toast";
import {
  createModerator,
  listActiveAirlines,
  listAdminHotels,
} from "../api.client";
import type { AirlineOption, HotelOption, ModeratorRole } from "../types";

function errorMessages(e: unknown): string[] {
  if (e instanceof ApiError) {
    if (e.messages && e.messages.length > 0) return e.messages;
    return [e.error ?? "Request failed"];
  }
  return ["Something went wrong"];
}

function findPassword(res: Record<string, unknown>): string | null {
  for (const [k, v] of Object.entries(res ?? {})) {
    if (/password/i.test(k) && typeof v === "string") return v;
  }
  return null;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function CreateModeratorForm() {
  const toast = useToast();

  const [options, setOptions] = useState<{
    hotels: HotelOption[];
    airlines: AirlineOption[];
  } | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<ModeratorRole>("airline_moderator");
  const [providerId, setProviderId] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [serverErrors, setServerErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [created, setCreated] = useState<{
    email: string;
    password: string | null;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([listAdminHotels(), listActiveAirlines()])
      .then(([h, a]) => {
        if (cancelled) return;
        setLoadError(null);
        setOptions({ hotels: h.items, airlines: a.data });
      })
      .catch((e) => {
        if (!cancelled) setLoadError(errorMessages(e)[0]);
      });
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  function validate(): boolean {
    const errs: Record<string, string> = {};
    if (!name.trim()) errs.name = "Name is required";
    else if (name.trim().length > 100) errs.name = "Name must be 100 characters or less";
    if (!EMAIL_RE.test(email.trim())) errs.email = "Email is invalid";
    if (!providerId) errs.providerId = "Choose a provider";
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setServerErrors([]);
    if (!validate()) return;
    setBusy(true);
    try {
      const res = await createModerator({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        role,
        providerId,
      });
      setCreated({ email: email.trim().toLowerCase(), password: findPassword(res) });
      toast.success("Moderator created");
      setName("");
      setEmail("");
      setProviderId("");
      setFieldErrors({});
    } catch (err) {
      setServerErrors(errorMessages(err));
    } finally {
      setBusy(false);
    }
  }

  async function copyPassword() {
    if (!created?.password) return;
    try {
      await navigator.clipboard.writeText(created.password);
      toast.success("Copied");
    } catch {
      toast.error("Could not copy, select and copy it manually");
    }
  }

  if (loadError) {
    return <ErrorState message={loadError} onRetry={() => setAttempt((a) => a + 1)} />;
  }
  if (!options) return <LoadingState />;

  const inputClass = "w-full rounded-lg border border-brand-tan bg-background px-3 py-2 text-foreground cursor-pointer transition-all duration-200 hover:border-brand-navy outline-none focus:ring-2 focus:ring-brand-navy";
  const labelClass = "mb-1 block text-sm font-semibold text-brand-navy";
  const errClass = "mt-1 text-sm text-brand-maroon";

  const providers =
    role === "hotel_moderator"
      ? options.hotels.map((h) => ({
          id: h._id,
          label: `${h.name} (${h.cityId}, ...${h._id.slice(-6)})${h.isActive ? "" : " - inactive"}`,
        }))
      : options.airlines.map((a) => ({
          id: a._id,
          label: `${a.name} (${a.iataCode})`,
        }));

  return (
    <div>
      <form
        onSubmit={onSubmit}
        noValidate
        className="max-w-xl space-y-4 rounded-xl border border-brand-tan p-6"
      >
        <div>
          <label htmlFor="mod-name" className={labelClass}>
            Name
          </label>
          <input
            id="mod-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={100}
            className={inputClass}
          />
          {fieldErrors.name && <p className={errClass}>{fieldErrors.name}</p>}
        </div>

        <div>
          <label htmlFor="mod-email" className={labelClass}>
            Email
          </label>
          <input
            id="mod-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass}
          />
          {fieldErrors.email && <p className={errClass}>{fieldErrors.email}</p>}
        </div>

        <div>
          <label htmlFor="mod-role" className={labelClass}>
            Moderator type
          </label>
          <select
            id="mod-role"
            value={role}
            onChange={(e) => {
              setRole(e.target.value as ModeratorRole);
              setProviderId("");
            }}
            className={inputClass}
          >
            <option value="airline_moderator">Airline moderator</option>
            <option value="hotel_moderator">Hotel moderator</option>
          </select>
        </div>

        <div>
          <label htmlFor="mod-provider" className={labelClass}>
            {role === "hotel_moderator" ? "Hotel" : "Airline"}
          </label>
          <select
            id="mod-provider"
            value={providerId}
            onChange={(e) => setProviderId(e.target.value)}
            className={inputClass}
          >
            <option value="">
              {role === "hotel_moderator" ? "Choose a hotel" : "Choose an airline"}
            </option>
            {providers.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
          {fieldErrors.providerId && <p className={errClass}>{fieldErrors.providerId}</p>}
        </div>

        {serverErrors.length > 0 && (
          <ul className="rounded-lg border border-brand-maroon p-3 text-sm text-brand-maroon">
            {serverErrors.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        )}

        <button
          type="submit"
          disabled={busy}
          className="rounded-lg bg-brand-navy px-5 py-2 font-semibold text-background cursor-pointer transition-all duration-200 hover:scale-105 hover:opacity-90 active:scale-95 disabled:opacity-60 disabled:hover:scale-100 shadow-sm"
        >
          {busy ? "Creating..." : "Create moderator"}
        </button>
      </form>

      {created && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-navy/60 p-4">
          <div className="w-full max-w-md rounded-xl bg-background p-6 shadow-xl">
            <h2 className="mb-2 text-xl font-bold text-brand-navy">Moderator created</h2>
            <p className="mb-3 text-sm text-brand-coffee">
              Temporary password for {created.email}. It is shown only once. The moderator
              must change it at first login.
            </p>
            {created.password ? (
              <code className="mb-4 block break-all rounded-lg bg-brand-tan px-3 py-2 text-brand-navy">
                {created.password}
              </code>
            ) : (
              <p className="mb-4 text-sm text-foreground">
                The account was created, but no password was found in the response.
              </p>
            )}
            <div className="flex justify-end gap-2">
              {created.password && (
                <button
                  onClick={copyPassword}
                 className="rounded-lg border border-brand-navy px-4 py-2 text-sm font-semibold text-brand-navy cursor-pointer transition-all duration-200 hover:bg-brand-navy hover:text-background hover:scale-105 active:scale-95 shadow-sm"
                >
                  Copy
                </button>
              )}
              <button
                onClick={() => setCreated(null)}
                className="rounded-lg bg-brand-navy px-4 py-2 text-sm font-semibold text-background cursor-pointer transition-all duration-200 hover:scale-105 hover:opacity-90 active:scale-95 shadow-sm"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}