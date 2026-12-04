"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { api } from "@/lib/api";
import { formActions, outlineButton, redButton } from "../styles";
import type { Hotel } from "../types";
import { field } from "./fields";
import { tierErrors, type TierRow } from "./tiers";
import { SaveErrors, useSave } from "./use-save";

/** Editor for the cancellation tiers (HTL-10). Saving replaces the whole list. */
export function TiersForm({ hotelId, tiers }: { hotelId: string; tiers: Hotel["cancellationTiers"] }) {
  const { busy, errors, save } = useSave();
  const [rows, setRows] = useState<(TierRow & { key: number })[]>(() =>
    tiers.map((t, key) => ({ key, daysBefore: String(t.daysBefore), refundPercent: String(t.refundPercent) })),
  );
  const [submitted, setSubmitted] = useState(false);
  const problems = tierErrors(rows);

  const change = (key: number, patch: Partial<TierRow>) =>
    setRows(rows.map((row) => (row.key === key ? { ...row, ...patch } : row)));

  function submit(event: React.FormEvent) {
    event.preventDefault();
    setSubmitted(true);
    if (problems.some(Boolean)) return;
    save(
      () =>
        api.put(`/api/hotels/${hotelId}/policies`, {
          cancellationTiers: rows.map((r) => ({
            daysBefore: Number(r.daysBefore),
            refundPercent: Number(r.refundPercent),
          })),
        }),
      "Cancellation policy saved.",
    );
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      {rows.length === 0 && <p className="text-sm text-brand-navy/80">No tiers: cancellations are not refunded.</p>}
      {rows.map((row, index) => (
        <div key={row.key} className="flex flex-col gap-1.5">
          <div className="grid grid-cols-[1fr_1fr_auto] items-end gap-3">
            <FormField label="Days before check-in" htmlFor={`days-${row.key}`}>
              <input
                id={`days-${row.key}`}
                inputMode="numeric"
                value={row.daysBefore}
                onChange={(e) => change(row.key, { daysBefore: e.target.value })}
                className={field}
              />
            </FormField>
            <FormField label="Refund %" htmlFor={`refund-${row.key}`}>
              <input
                id={`refund-${row.key}`}
                inputMode="numeric"
                value={row.refundPercent}
                onChange={(e) => change(row.key, { refundPercent: e.target.value })}
                className={field}
              />
            </FormField>
            <Button
              type="button"
              size="lg"
              className={`h-11 px-4 ${outlineButton}`}
              aria-label={`Remove tier ${index + 1}`}
              onClick={() => setRows(rows.filter((r) => r.key !== row.key))}
            >
              Remove
            </Button>
          </div>
          {submitted && problems[index] && (
            <p role="alert" className="text-sm font-medium text-destructive">
              {problems[index]}
            </p>
          )}
        </div>
      ))}
      <SaveErrors errors={errors} />
      <div className={formActions}>
        <Button
          type="button"
          size="lg"
          className={`h-11 px-5 ${outlineButton}`}
          onClick={() =>
            setRows([...rows, { key: Math.max(-1, ...rows.map((r) => r.key)) + 1, daysBefore: "", refundPercent: "" }])
          }
        >
          Add tier
        </Button>
        <Button type="submit" size="lg" className={`h-11 px-7 ${redButton}`} disabled={busy}>
          {busy ? "Saving…" : "Save policy"}
        </Button>
      </div>
    </form>
  );
}
