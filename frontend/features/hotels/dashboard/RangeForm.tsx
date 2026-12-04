"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { outlineButton, redButton } from "../styles";
import { field } from "./fields";
import { rangeError } from "./room-input";

/** A start and end date with one button. When `onSubmit` resolves to true the fields are cleared. */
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
    if (!found && (await onSubmit(dates.start, dates.end))) setDates({ start: "", end: "" });
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-1.5">
      <div className="grid items-end gap-3 sm:grid-cols-[1fr_1fr_auto]">
        {(["start", "end"] as const).map((key) => (
          <FormField key={key} label={key === "start" ? "From" : "Until (checkout day)"} htmlFor={`${id}-${key}`}>
            <input
              id={`${id}-${key}`}
              type="date"
              min={min}
              value={dates[key]}
              onChange={(e) => setDates({ ...dates, [key]: e.target.value })}
              className={field}
            />
          </FormField>
        ))}
        <Button type="submit" size="lg" className={`h-11 px-5 ${quiet ? outlineButton : redButton}`} disabled={busy}>
          {label}
        </Button>
      </div>
      {problem && (
        <p role="alert" className="text-xs font-medium text-destructive">
          {problem}
        </p>
      )}
    </form>
  );
}
