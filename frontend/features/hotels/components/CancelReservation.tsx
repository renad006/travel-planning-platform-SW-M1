"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { api, ApiError } from "@/lib/api";
import { formatPrice } from "../format";
import { outlineButton } from "../styles";

interface RefundPreview {
  percent: number;
  amount: number;
  daysRemaining: number;
}

/** Shows the refund first, then cancels the whole reservation after a confirmation (HTL-21, GEN-03). */
export function CancelReservation({ id }: { id: string }) {
  const router = useRouter();
  const [preview, setPreview] = useState<RefundPreview | null>(null);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setErrors([]);
    try {
      await action();
    } catch (error) {
      setPreview(null);
      setErrors(error instanceof ApiError ? error.messages : ["We could not reach the server. Try again."]);
    } finally {
      setBusy(false);
    }
  }

  const ask = () =>
    run(async () => setPreview(await api.get<RefundPreview>(`/api/hotel-bookings/${id}/refund-preview`)));

  const confirm = () =>
    run(async () => {
      const refundDue = (preview?.amount ?? 0) > 0;
      await api.post(`/api/hotel-bookings/${id}/cancel`);
      setPreview(null);
      router.refresh();
      // the refund is linked to the reservation a moment later: reload again once it is there
      for (let tries = 0; refundDue && tries < 8; tries++) {
        await new Promise((resolve) => setTimeout(resolve, 1000));
        if ((await api.get<{ refundId?: string }>(`/api/hotel-bookings/${id}`)).refundId) {
          router.refresh();
          break;
        }
      }
    });

  return (
    <section aria-label="Cancel reservation" className="flex flex-col gap-3">
      <Button size="lg" className={`h-10 self-end px-5 ${outlineButton}`} onClick={ask} disabled={busy}>
        {busy && !preview ? "Checking refund…" : "Cancel reservation"}
      </Button>
      <ConfirmDialog
        open={preview !== null}
        title="Cancel this reservation?"
        description={
          preview
            ? `You get back ${formatPrice(preview.amount)} (${preview.percent}% of the total), ${preview.daysRemaining} ${preview.daysRemaining === 1 ? "day" : "days"} before check-in. All rooms are released. This cannot be undone.`
            : undefined
        }
        confirmLabel="Yes, cancel it"
        cancelLabel="Keep reservation"
        loading={busy}
        onConfirm={confirm}
        onCancel={() => setPreview(null)}
      />
      {errors.length > 0 && (
        <ul role="alert" className="text-sm text-destructive">
          {errors.map((message) => (
            <li key={message}>{message}</li>
          ))}
        </ul>
      )}
    </section>
  );
}
