"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { flightsApi } from "../api";
import { FormMessage, errorMessages } from "./ui";

/**
 * FLT-06: cancel a Scheduled flight after confirmation (GEN-03, Member 1's shared ConfirmDialog).
 * Bookings are then cancelled with a 100% refund by the bookings module.
 */
export function CancelFlightButton({ flightId, flightNumber }: { flightId: string; flightNumber: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [errors, setErrors] = useState<string[] | null>(null);
  const [busy, setBusy] = useState(false);

  async function cancel() {
    setBusy(true);
    setErrors(null);
    try {
      await flightsApi.cancelFlight(flightId);
      setOpen(false);
      router.refresh();
    } catch (e) {
      setOpen(false);
      setErrors(errorMessages(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <Button type="button" variant="destructive" onClick={() => setOpen(true)} disabled={busy}>
        Cancel flight
      </Button>
      <FormMessage errors={errors} />
      <ConfirmDialog
        open={open}
        title={`Cancel flight ${flightNumber}?`}
        description="All its bookings will be cancelled with a full refund and passengers will be notified. This cannot be undone."
        confirmLabel="Yes, cancel flight"
        cancelLabel="Keep flight"
        loading={busy}
        onConfirm={cancel}
        onCancel={() => setOpen(false)}
      />
    </div>
  );
}
