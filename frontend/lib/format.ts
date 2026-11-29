/** Format a date in a specific IANA time zone, e.g. flight times at the airport's local time. */
export function formatInZone(
  date: string | Date,
  timeZone: string,
  options: Intl.DateTimeFormatOptions = {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  },
): string {
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return "-";
  try {
    return new Intl.DateTimeFormat("en-GB", { ...options, timeZone }).format(d);
  } catch {
    return new Intl.DateTimeFormat("en-GB", options).format(d);
  }
}

/** Date only, in the viewer's local time zone. */
export function formatDate(date: string | Date): string {
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return "-";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(d);
}

/** Money with the currency code, e.g. formatMoney(1250, "EGP") -> "EGP 1,250.00". */
export function formatMoney(amount: number, currency: string): string {
  if (typeof amount !== "number" || Number.isNaN(amount)) return "-";
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      currencyDisplay: "code",
    }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
}