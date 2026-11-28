"use client";

import { useEffect, useId, useRef, useState } from "react";
import { flightsApi } from "../api";
import type { Airport } from "../types";

type Props = {
  label: string;
  /** IATA code, e.g. "CAI" (empty string = nothing chosen). */
  value: string;
  onChange: (iataCode: string) => void;
  error?: string;
  placeholder?: string;
};

/** FLT-02: pick an airport from the read-only list (search by code or name). */
export function AirportPicker({ label, value, onChange, error, placeholder = "City, airport or code" }: Props) {
  const inputId = useId();
  const listId = useId();
  const [text, setText] = useState(value);
  const [options, setOptions] = useState<Airport[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const userTyped = useRef(false);

  // Prefilled code (e.g. from the URL): show "CAI – Cairo International Airport".
  useEffect(() => {
    if (!value || userTyped.current) return;
    let active = true;
    flightsApi
      .searchAirports(value)
      .then((res) => {
        const match = res.data.find((a) => a.iataCode === value);
        if (active && match) setText(`${match.iataCode} – ${match.name}`);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [value]);

  // Debounced search while typing.
  useEffect(() => {
    if (!userTyped.current) return;
    const q = text.trim();
    if (q.length < 2) {
      setOptions([]);
      return;
    }
    let active = true;
    const timer = setTimeout(() => {
      setLoading(true);
      setLoadError(null);
      flightsApi
        .searchAirports(q)
        .then((res) => active && setOptions(res.data))
        .catch(() => active && setLoadError("Could not load airports"))
        .finally(() => active && setLoading(false));
    }, 250);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [text]);

  function choose(a: Airport) {
    userTyped.current = false;
    setText(`${a.iataCode} – ${a.name}`);
    setOpen(false);
    onChange(a.iataCode);
  }

  return (
    <div className="relative flex flex-col gap-1">
      <label htmlFor={inputId} className="text-sm font-medium text-foreground">
        {label}
      </label>
      <input
        id={inputId}
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-invalid={!!error}
        autoComplete="off"
        className="h-10 rounded-md border border-input bg-background px-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring"
        placeholder={placeholder}
        value={text}
        onChange={(e) => {
          userTyped.current = true;
          setText(e.target.value);
          setOpen(true);
          if (value) onChange(""); // typing again clears the previous choice
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
      />
      {open && (loading || loadError || options.length > 0) && (
        <ul
          id={listId}
          role="listbox"
          className="absolute top-full z-20 mt-1 max-h-64 w-full overflow-auto rounded-md border border-border bg-popover text-popover-foreground shadow-md"
        >
          {loading && <li className="px-3 py-2 text-sm text-muted-foreground">Searching…</li>}
          {loadError && <li className="px-3 py-2 text-sm font-medium text-destructive">{loadError}</li>}
          {!loading &&
            options.map((a) => (
              <li key={a.iataCode} role="option" aria-selected={a.iataCode === value}>
                <button
                  type="button"
                  className="w-full px-3 py-2 text-left text-sm hover:bg-muted"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => choose(a)}
                >
                  <span className="font-semibold">{a.iataCode}</span> – {a.name}
                  <span className="ml-1 text-muted-foreground">({a.countryCode})</span>
                </button>
              </li>
            ))}
        </ul>
      )}
      {error && <p role="alert" className="text-sm font-medium text-destructive">⚠ {error}</p>}
    </div>
  );
}