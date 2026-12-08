"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { outlineButton, redButton } from "../styles";
import { field } from "./fields";
import { rangeError } from "./room-input";

/**
 * A start and end date with one button. A new range (no start/end given) is cleared when `onSubmit` resolves to true.
 * A saved range goes back to its saved dates when `onSubmit` resolves to false (the backend rejected the change).
 */
export function RangeForm({
  id,
  start = "",
  end = "",
  min,
  label,
  quiet = false,
  busy,
  onSubmit,
}: {
  id: string;
  start?: string;
  end?: string;
  min?: string;
  label: string;
  quiet?: boolean;
  busy: boolean;
  onSubmit: (start: string, end: string) => Promise<boolean> | void;
}) {
  const [dates, setDates] = useState({ start, end });
  const [problem, setProblem] = useState<string | null>(null);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const found = rangeError(dates.start, dates.end);
    setProblem(found);
    if (found) return;
    const saved = await onSubmit(dates.start, dates.end);
    const editing = Boolean(start || end);
    if (saved === true && !editing) setDates({ start: "", end: "" });
    if (saved === false && editing) setDates({ start, end });
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-1.5">
      {/* wraps by the space it is given: the button drops to its own line in a narrow card */}
      <div className="flex flex-wrap items-end gap-3">
        {(["start", "end"] as const).map((key) => (
          <div key={key} className="min-w-36 flex-1">
            <FormField label={key === "start" ? "From" : "Until (checkout day)"} htmlFor={`${id}-${key}`}>
              <input
                id={`${id}-${key}`}
                type="date"
                min={min}
                value={dates[key]}
                onChange={(e) => setDates({ ...dates, [key]: e.target.value })}
                className={field}
              />
            </FormField>
          </div>
        ))}
        <Button type="submit" size="lg" className={`ml-auto h-11 px-5 ${quiet ? outlineButton : redButton}`} disabled={busy}>
          {label}
        </Button>
      </div>
      {problem && (
        <p role="alert" className="text-sm font-medium text-destructive">
          {problem}
        </p>
      )}
    </form>
  );
}
