"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { flightsApi } from "../api";
import { FormMessage, errorMessages } from "./ui";

/**
 * FLT-06: cancel a Scheduled flight after confirmation (GEN-03).
 * Bookings are then cancelled with a 100% refund by the bookings module.
 * TODO: replace window.confirm with Member 1's <ConfirmDialog/> once it is merged.
 */
export function CancelFlightButton({ flightId, flightNumber }: { flightId: string; flightNumber: string }) {
  const router = useRouter();
  const [errors, setErrors] = useState<string[] | null>(null);
  const [busy, setBusy] = useState(false);

  async function cancel() {
    const ok = window.confirm(
      `Cancel flight ${flightNumber}?\n\nAll its bookings will be cancelled with a full refund and passengers will be notified. This cannot be undone.`,
    );
    if (!ok) return;
    setBusy(true);
    setErrors(null);
    try {
      await flightsApi.cancelFlight(flightId);
      router.refresh();
    } catch (e) {
      setErrors(errorMessages(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <Button
        type="button"
        onClick={cancel}
        disabled={busy}
        variant="destructive"
      >
        {busy ? "Cancelling…" : "Cancel flight"}
      </Button>
      <FormMessage errors={errors} />
    </div>
  );
}
