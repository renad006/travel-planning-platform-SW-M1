/** Shared look of the hotel pages in three palette colors: navy text, white cards, maroon actions, tan accents. */
const ease = "transition duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]";

export const surface = "rounded-2xl border border-brand-tan/60 bg-card text-card-foreground";
export const redButton = `rounded-full bg-brand-maroon text-card hover:bg-brand-maroon/90 active:scale-[0.98] ${ease}`;
export const outlineButton = `rounded-full border border-brand-navy/20 bg-card text-brand-navy hover:border-brand-navy hover:bg-brand-navy hover:text-card ${ease}`;
/** Where a form's buttons live: bottom right under a divider, primary last. */
export const formActions = "flex flex-wrap justify-end gap-3 border-t border-brand-tan/60 pt-4";
/** Makes the shared StatusBadge large enough to read at a glance. */
export const badge = "justify-center px-3 py-1 text-sm whitespace-nowrap";
export const sectionHeading = "text-xl font-semibold tracking-tight";
export const chip = "rounded-full bg-brand-tan/30 px-3 py-1 text-sm font-medium";
