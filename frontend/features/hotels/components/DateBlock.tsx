const part = (day: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-GB", { ...options, timeZone: "UTC" }).format(new Date(day));

/** "13 Dec 2026". Stays are calendar days, so format them in UTC. */
export const shortDate = (day: string) => part(day, { day: "numeric", month: "short", year: "numeric" });

/** The check-in day as a calendar tile. Decorative: the full dates are written next to it. */
export function DateBlock({ day }: { day: string }) {
  return (
    <p aria-hidden className="flex size-16 shrink-0 flex-col items-center justify-center rounded-2xl bg-brand-tan/30">
      <span className="text-2xl leading-none font-semibold tabular-nums">{part(day, { day: "numeric" })}</span>
      <span className="text-sm font-medium">{part(day, { month: "short" })}</span>
    </p>
  );
}
