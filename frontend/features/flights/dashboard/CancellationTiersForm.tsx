"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { flightsApi } from "../api";
import { describeTiers } from "../format";
import type { Airline, CancellationTier } from "../types";
import { FormMessage, errorMessages, inputClass } from "./ui";

type Row = { days: string; percent: string };
const MAX_ROWS = 20;

/**
 * FLT-09: cancellation tiers "days before departure -> refund %".
 * Thresholds must be unique. The highest tier not above the days left applies; below the lowest tier = 0%.
 */
export function CancellationTiersForm({ airline }: { airline: Airline }) {
  const router = useRouter();
  const [rows, setRows] = useState<Row[]>(
    [...(airline.cancellationPolicy ?? [])]
      .sort((a, b) => b.daysBeforeDeparture - a.daysBeforeDeparture)
      .map((t) => ({ days: String(t.daysBeforeDeparture), percent: String(t.refundPercentage) })),
  );
  const [rowErrors, setRowErrors] = useState<Record<number, string>>({});
  const [serverErrors, setServerErrors] = useState<string[] | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function update(i: number, patch: Partial<Row>) {
    setRows((rs) => rs.map((r, j) => (j === i ? { ...r, ...patch } : r)));
    setSuccess(null);
  }

  function parse(): { tiers: CancellationTier[] | null; errors: Record<number, string> } {
    const errors: Record<number, string> = {};
    const seen = new Map<number, number>();
    const tiers = rows.map((r, i) => {
      const d = Number(r.days);
      const p = Number(r.percent);
      if (r.days.trim() === "" || !Number.isInteger(d) || d < 0) errors[i] = "Days must be a whole number, 0 or more";
      else if (r.percent.trim() === "" || !Number.isFinite(p) || p < 0 || p > 100) errors[i] = "Refund must be between 0 and 100";
      else if (seen.has(d)) errors[i] = `Another tier already uses ${d} days`;
      else seen.set(d, i);
      return { daysBeforeDeparture: d, refundPercentage: p };
    });
    return { tiers: Object.keys(errors).length ? null : tiers, errors };
  }

  async function submit(ev: FormEvent) {
    ev.preventDefault();
    setSuccess(null);
    setServerErrors(null);
    const { tiers, errors } = parse();
    setRowErrors(errors);
    if (!tiers) return;

    setSaving(true);
    try {
      await flightsApi.setCancellationPolicy(airline._id, tiers);
      setSuccess("Cancellation policy saved.");
      router.refresh();
    } catch (e) {
      setServerErrors(errorMessages(e));
    } finally {
      setSaving(false);
    }
  }

  const preview = parse().tiers;

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      {rows.length === 0 ? (
        <p className="rounded-md border border-dashed border-border p-4 text-center text-sm text-muted-foreground">
          No tiers yet: passengers get no refund when they cancel. Add a tier below.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {rows.map((r, i) => (
            <li key={i} className="flex flex-col gap-1">
              <div className="flex flex-wrap items-end gap-3">
                <label className="flex flex-col gap-1 text-sm font-medium">
                  Days before departure
                  <input
                    type="number"
                    min={0}
                    step={1}
                    className={`${inputClass} w-36`}
                    value={r.days}
                    aria-invalid={!!rowErrors[i]}
                    onChange={(e) => update(i, { days: e.target.value })}
                  />
                </label>
                <label className="flex flex-col gap-1 text-sm font-medium">
                  Refund %
                  <input
                    type="number"
                    min={0}
                    max={100}
                    className={`${inputClass} w-28`}
                    value={r.percent}
                    aria-invalid={!!rowErrors[i]}
                    onChange={(e) => update(i, { percent: e.target.value })}
                  />
                </label>
                <Button type="button" variant="outline" onClick={() => setRows((rs) => rs.filter((_, j) => j !== i))}>
                  Remove
                </Button>
              </div>
              {rowErrors[i] && (
                <span role="alert" className="text-sm font-medium text-destructive">
                  ⚠ {rowErrors[i]}
                </span>
              )}
            </li>
          ))}
        </ul>
      )}

      <Button
        type="button"
        variant="outline"
        className="self-start"
        disabled={rows.length >= MAX_ROWS}
        onClick={() => setRows((rs) => [...rs, { days: "", percent: "" }])}
      >
        + Add tier
      </Button>

      {preview && (
        <div className="rounded-md bg-muted p-3 text-sm">
          <p className="mb-1 font-medium">What passengers will see:</p>
          <ul className="list-disc space-y-1 pl-5">
            {describeTiers(preview).map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>
      )}

      <FormMessage errors={serverErrors} success={success} />
      <Button type="submit" className="self-start" disabled={saving}>
        {saving ? "Saving…" : "Save cancellation policy"}
      </Button>
    </form>
  );
}
