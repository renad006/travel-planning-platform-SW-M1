"use client";

import { useState } from "react";
import type { AirlineSummary } from "../types";

/** Airline logo (GEN-08). Falls back to the airline code when there is no logo or it fails to load. */
export function AirlineLogo({ airline, size = 32 }: { airline: AirlineSummary; size?: number }) {
  const [failed, setFailed] = useState(false);
  const style = { width: size, height: size };

  if (!airline.logoUrl || failed) {
    return (
      <span
        style={style}
        className="flex shrink-0 items-center justify-center rounded bg-muted text-xs font-semibold text-muted-foreground"
        aria-label={`${airline.name} logo`}
      >
        {airline.iataCode}
      </span>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={airline.logoUrl}
      alt={`${airline.name} logo`}
      style={style}
      className="shrink-0 rounded object-contain"
      onError={() => setFailed(true)}
    />
  );
}
