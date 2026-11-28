// Small building blocks for the airline dashboard forms.
// TODO: replace with Member 1's <FormField/> and toast helper once they are merged.
import type { ReactNode } from "react";

export const inputClass =
  "h-10 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground outline-none focus:ring-2 focus:ring-ring aria-[invalid=true]:border-destructive";

export function Field({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1 text-sm font-medium text-foreground">
      {label}
      {hint && <span className="text-xs font-normal text-muted-foreground">{hint}</span>}
      {children}
      {error && (
        <span role="alert" className="text-sm font-medium text-destructive">
          ⚠ {error}
        </span>
      )}
    </label>
  );
}

/** Backend errors (ApiError.messages) or a success line. */
export function FormMessage({ errors, success }: { errors?: string[] | null; success?: string | null }) {
  if (errors && errors.length > 0) {
    return (
      <div role="alert" className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive">
        {errors.map((m) => (
          <p key={m}>⚠ {m}</p>
        ))}
      </div>
    );
  }
  if (success) {
    return (
      <p role="status" className="rounded-md border border-border bg-muted px-3 py-2 text-sm font-medium text-foreground">
        ✓ {success}
      </p>
    );
  }
  return null;
}

export function Card({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4 rounded-lg border border-border bg-card p-5 text-card-foreground shadow-sm">
      <div>
        <h2 className="text-lg font-semibold">{title}</h2>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>
      {children}
    </section>
  );
}

export function errorMessages(e: unknown): string[] {
  if (e && typeof e === "object" && "messages" in e && Array.isArray((e as { messages: unknown }).messages)) {
    return (e as { messages: string[] }).messages;
  }
  return ["Something went wrong. Please try again."];
}
