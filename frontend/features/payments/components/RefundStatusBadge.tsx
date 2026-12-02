"use client";

import { useEffect, useState } from "react";
import { formatMoney } from "@/lib/format";
import { cn } from "@/lib/utils";
import { getRefund } from "../api.client";
import type { RefundStatus } from "../types";

const LABEL: Record<RefundStatus, string> = {
  pending: "Refund pending",
  refunded: "Refunded",
  failed: "Refund failed",
};

const STYLE: Record<RefundStatus, string> = {
  pending: "bg-brand-coffee text-white",
  refunded: "bg-brand-steel text-white",
  failed: "bg-brand-maroon text-white",
};

type Props = {
  /** Either pass the values you already have... */
  status?: RefundStatus;
  amount?: number;
  percent?: number;
  currency?: string;
  reason?: string;
  /** ...or just the refund id and the badge loads the details itself (PAY-03). */
  refundId?: string;
  /** Show amount / percent / reason under the badge. */
  detail?: boolean;
  className?: string;
};

export function RefundStatusBadge({ detail = true, className, refundId, currency = "USD", ...given }: Props) {
  const [loaded, setLoaded] = useState<Props | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!refundId) return;
    let cancelled = false;
    getRefund(refundId)
      .then((r) => {
        if (!cancelled) setLoaded({ status: r.status, amount: r.amount, percent: r.percent, reason: r.reason });
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [refundId]);

  const data = refundId ? loaded : given;
  if (refundId && failed) return <span className="text-xs text-muted-foreground">Refund details unavailable</span>;
  if (!data?.status) return refundId ? <span className="text-xs text-muted-foreground">Loading refund...</span> : null;

  return (
    <div className={cn("inline-flex flex-col gap-1", className)}>
      <span
        className={cn(
          "inline-flex w-fit items-center rounded-full px-2.5 py-0.5 text-xs font-semibold",
          STYLE[data.status],
        )}
      >
        {LABEL[data.status]}
      </span>
      {detail && (
        <span className="text-sm text-foreground">
          {data.amount !== undefined && <strong>{formatMoney(data.amount, currency.toUpperCase())}</strong>}
          {data.percent !== undefined && <> ({data.percent}% of the total)</>}
          {data.reason && <span className="block text-xs text-muted-foreground">{data.reason}</span>}
        </span>
      )}
    </div>
  );
}