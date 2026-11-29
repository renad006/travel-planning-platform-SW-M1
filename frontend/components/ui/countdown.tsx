"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/** Counts down to `expiresAt` (ISO string or Date), e.g. a booking hold timer. */
export function Countdown({
  expiresAt,
  onExpire,
  className,
}: {
  expiresAt: string | Date;
  onExpire?: () => void;
  className?: string;
}) {
  const target = new Date(expiresAt).getTime();
  const [now, setNow] = useState(() => Date.now());
  const fired = useRef(false);
  const remaining = Math.max(0, target - now);

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (remaining === 0 && !fired.current) {
      fired.current = true;
      onExpire?.();
    }
  }, [remaining, onExpire]);

  const totalSeconds = Math.floor(remaining / 1000);
  const mm = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
  const ss = String(totalSeconds % 60).padStart(2, "0");
  const urgent = totalSeconds <= 60;

  return (
    <span
      suppressHydrationWarning
      role="timer"
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 font-mono text-sm font-semibold",
        urgent ? "bg-brand-maroon text-white" : "bg-brand-tan text-brand-navy",
        className,
      )}
    >
      {remaining === 0 ? "Expired" : `${mm}:${ss}`}
    </span>
  );
}