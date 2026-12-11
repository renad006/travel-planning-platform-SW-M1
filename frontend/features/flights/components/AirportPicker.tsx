"use client";

import { useEffect, useId, useState } from "react";
import { flightsApi } from "../api";
import type { Airport } from "../types";

type Props = {
  label: string;
  /** IATA code, e.g. "CAI" (empty string = nothing chosen). */
  value: string;
  onChange: (iataCode: string) => void;
  error?: string;
  placeholder?: string;
  /** Search-bar look on laptops (borderless field inside the pill). */
  bar?: boolean;
  /** Do not print the error under the field (the form shows it elsewhere). */
  hideError?: boolean;
};

/**
 * Words people add that are not part of the city or code ("cairo airport", "dubai intl").
 * They are dropped before searching, so the backend matches on the city / name / code.
 */
const FILLER = /\b(airports?|international|intl|int'l)\b/gi;
function cleanQuery(text: string): string {
  const cleaned = text.replace(FILLER, " ").replace(/\s+/g, " ").trim();
  return cleaned.length >= 2 ? cleaned : text.trim();
}

/** FLT-02: pick an airport from the read-only list (search by code or name). */
export function AirportPicker({
  label,
  value,
  onChange,
  error,
  placeholder = "City, airport or code",
  bar = false,
  hideError = false,
}: Props) {
  const inputId = useId();
  const listId = useId();
  const [text, setText] = useState(value);
  /** true while the user is typing a new search (false when the value came from props or a choice). */
  const [typing, setTyping] = useState(false);
  const [open, setOpen] = useState(false);
  /** Last search result, tagged with the query it belongs to (so stale results are never shown). */
  const [result, setResult] = useState<{ q: string; data: Airport[]; error: string | null } | null>(null);

    // NEW: State to hold the default list of airports when the dropdown is clicked empty
  const [defaultAirports, setDefaultAirports] = useState<Airport[]>([]);

  // Prefilled code (e.g. from the URL): show "CAI - Cairo International Airport".
  // setText runs only after the request finishes (never directly in the effect).
  useEffect(() => {
    if (!value || typing) return;
    let active = true;
    flightsApi
      .searchAirports(value)
      .then((res) => {
        const match = res.data.find((a) => a.iataCode === value);
        if (active && match) setText(`${match.iataCode} - ${match.name}`);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [value, typing]);

   // NEW: Fetch the default list when the user clicks the input and it's empty
  useEffect(() => {
    if (open && !text && defaultAirports.length === 0) {
      flightsApi.searchAirports("").then((res) => {
        setDefaultAirports(res.data);
      }).catch(() => {
        // If searching with an empty string fails, try a generic search to get the seeded 8
        flightsApi.searchAirports("a").then((res) => setDefaultAirports(res.data)).catch(() => undefined);
      });
    }
  }, [open, text, defaultAirports.length]);


  // Derived during render instead of being stored by an effect (React lint: no setState in effects).
  const query = cleanQuery(text);
  const searching = typing && query.length >= 2;

  // Debounced search while typing: state is only set after the request finishes.
  useEffect(() => {
    if (!searching) return;
    let active = true;
    const timer = setTimeout(() => {
      flightsApi
        .searchAirports(query)
        .then((res) => active && setResult({ q: query, data: res.data, error: null }))
        .catch(() => active && setResult({ q: query, data: [], error: "Could not load airports" }));
    }, 250);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [searching, query]);

  const current = searching && result?.q === query ? result : null;
  const loading = searching && !current;
  // NEW: Show search results if typing, otherwise show the default list
  const options = typing ? (current?.data ?? []) : defaultAirports;
  const loadError = current?.error ?? null;
  const noMatch = searching && !!current && !loadError && options.length === 0;

  function choose(a: Airport) {
    setTyping(false);
    setText(`${a.iataCode} - ${a.name}`);
    setOpen(false);
    onChange(a.iataCode);
  }

  const inputBase =
    "rounded-md border border-input bg-background px-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring";

  return (
    <div className="relative flex flex-col gap-1 lg:data-[bar=true]:gap-0" data-bar={bar}>
      <label
        htmlFor={inputId}
        className={bar ? "text-sm font-semibold text-foreground lg:text-brand-navy" : "text-sm font-medium text-foreground"}
      >
        {label}
      </label>
      <input
        id={inputId}
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-invalid={!!error}
        autoComplete="off"
        className={bar ? `h-10 ${inputBase} lg:h-7 lg:border-0 lg:bg-transparent lg:px-0` : `h-10 ${inputBase}`}
        placeholder={placeholder}
        value={text}
        onChange={(e) => {
          setTyping(true);
          setText(e.target.value);
          setOpen(true);
          if (value) onChange(""); // typing again clears the previous choice
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => {
          // Typed a city but did not click: if exactly one airport matches, pick it automatically.
          if (!value && options.length === 1) choose(options[0]);
          setTimeout(() => setOpen(false), 150);
        }}
         // NEW: Add a click handler to open it even if already focused
        onClick={() => setOpen(true)}
      />
      {open && (loading || loadError || noMatch || options.length > 0) && (
        <ul
          id={listId}
          role="listbox"
          className={`absolute top-full z-30 mt-1 max-h-64 w-full overflow-auto rounded-md border border-border bg-popover text-popover-foreground shadow-md ${
            bar ? "lg:w-80" : ""
          }`}
        >
          {loading && <li className="px-3 py-2 text-sm text-muted-foreground">Searching...</li>}
          {loadError && <li className="px-3 py-2 text-sm font-medium text-destructive">{loadError}</li>}
          {noMatch && (
            <li className="px-3 py-2 text-sm text-muted-foreground">
              No airport matches &ldquo;{query}&rdquo;. Try the city name (e.g. Cairo) or the code (e.g. CAI).
            </li>
          )}
          {!loading &&
            options.map((a) => (
              <li key={a.iataCode} role="option" aria-selected={a.iataCode === value}>
                <button
                  type="button"
                  className="w-full px-3 py-2 text-left text-sm hover:bg-muted"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => choose(a)}
                >
                  <span className="font-semibold">{a.iataCode}</span> - {a.name}
                  <span className="ml-1 text-muted-foreground">({a.countryCode})</span>
                </button>
              </li>
            ))}
        </ul>
      )}
      {error && !hideError && (
        <p role="alert" className="text-sm font-medium text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}