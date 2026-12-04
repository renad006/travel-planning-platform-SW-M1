// Shared look of the flight booking pages. Palette tokens only (no hex).
const ease = "transition duration-200 ease-out";

export const card = "rounded-2xl bg-card p-5 text-card-foreground shadow-sm ring-1 ring-brand-navy/10 sm:p-6";
export const primaryButton = `inline-flex items-center justify-center rounded-full bg-brand-maroon px-6 py-2.5 text-sm font-semibold text-white hover:opacity-90 disabled:pointer-events-none disabled:opacity-50 ${ease}`;
export const secondaryButton = `inline-flex items-center justify-center rounded-full border border-brand-navy/25 bg-card px-6 py-2.5 text-sm font-semibold text-brand-navy hover:bg-brand-navy hover:text-white disabled:pointer-events-none disabled:opacity-50 ${ease}`;
export const input =
  "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring aria-[invalid=true]:border-brand-maroon";
export const heading = "text-lg font-semibold tracking-tight text-foreground";
export const muted = "text-sm text-muted-foreground";
export const alertBox = "rounded-xl border border-brand-maroon/30 bg-brand-maroon/5 px-4 py-3 text-sm text-brand-maroon";
