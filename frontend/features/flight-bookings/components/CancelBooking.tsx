"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/components/ui/toast";
import { ApiError } from "@/lib/api";
import { formatMoney } from "@/lib/format";
import { flightBookingsApi } from "../api";
import { alertBox, card, heading, muted, secondaryButton } from "../styles";
import type { CancellationPreview } from "../types";

function message(e: unknown): string {
  if (e instanceof ApiError) return e.messages.join(" ") || e.message;
  return "Something went wrong. Check your connection and try again.";
}

/** FLT-26: refund preview from the backend → confirm (GEN-03) → cancel. */
export function CancelBooking({ bookingId }: { bookingId: string }) {
  const router = useRouter();
  const toast = useToast();
  const [preview, setPreview] = useState<CancellationPreview | null>(null);
  const [loading, setLoading] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function openPreview() {
    setLoading(true);
    setError(null);
    try {
      setPreview(await flightBookingsApi.cancellationPreview(bookingId));
    } catch (e) {
      // e.g. 409 "the flight already departed"
      setError(message(e));
    } finally {
      setLoading(false);
    }
  }

  const close = useCallback(() => setPreview(null), []);

  async function confirmCancel() {
    setCancelling(true);
    try {
      await flightBookingsApi.cancel(bookingId);
      const refund = preview?.refundAmount ?? 0;
      setPreview(null);
      toast.success(refund > 0 ? "Your booking was cancelled. Your refund is being processed." : "Your booking was cancelled.");
      router.refresh();
    } catch (e) {
      setPreview(null);
      setError(message(e));
      toast.error(message(e));
    } finally {
      setCancelling(false);
    }
  }

  const money = (n: number) => (preview ? formatMoney(n, preview.currency) : "");
  const description = preview
    ? preview.refundAmount > 0
      ? `You paid ${money(preview.paidAmount)}. Cancelling now (${preview.daysRemaining} day${preview.daysRemaining === 1 ? "" : "s"} before departure) refunds ${preview.refundPercent}%: ${money(preview.refundAmount)}. Your seats are released. This cannot be undone.`
      : `You paid ${money(preview.paidAmount)}. Cancelling now (${preview.daysRemaining} day${preview.daysRemaining === 1 ? "" : "s"} before departure) gives no refund under the airline's policy. Your seats are released. This cannot be undone.`
    : undefined;

  return (
    <section className={`${card} flex flex-col gap-3`}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className={heading}>Cancel this booking</h2>
          <p className={muted}>You can cancel any time before departure. We show the exact refund before you confirm.</p>
        </div>
        <button type="button" className={secondaryButton} onClick={openPreview} disabled={loading || cancelling}>
          {loading ? "Checking refund..." : "Cancel booking"}
        </button>
      </div>
      {error && (
        <p role="alert" className={alertBox}>
          {error}
        </p>
      )}
      <ConfirmDialog
        open={!!preview}
        title="Cancel the whole booking?"
        description={description}
        confirmLabel={preview && preview.refundAmount > 0 ? `Cancel and refund ${money(preview.refundAmount)}` : "Cancel booking"}
        cancelLabel="Keep booking"
        loading={cancelling}
        onConfirm={confirmCancel}
        onCancel={close}
      />
    </section>
  );
}
