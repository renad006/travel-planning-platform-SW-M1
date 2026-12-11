import { formatDate, formatMoney } from "@/lib/format";
import { card, heading } from "../styles";
import type { ChangeRecord } from "../types";

/** FLT-27: the changes already applied to this booking. */
export function ChangeHistory({ changes, currency }: { changes: ChangeRecord[]; currency: string }) {
  if (changes.length === 0) return null;
  return (
    <section className={card}>
      <h2 className={`${heading} mb-2`}>Flight changes</h2>
      <ul className="divide-y divide-border text-sm">
        {[...changes].reverse().map((c, i) => (
          <li key={`${c.at}-${i}`} className="flex flex-wrap justify-between gap-2 py-2">
            <span>
              {c.direction === "return" ? "Return" : "Outbound"}: {c.fromFlightNumber} → {c.toFlightNumber}
              <span className="text-muted-foreground"> · {formatDate(c.at)}</span>
            </span>
            <span className="tabular-nums text-muted-foreground">
              {c.amountPaid > 0
                ? `Paid ${formatMoney(c.amountPaid, currency)}`
                : c.refundAmount > 0
                  ? `Refunded ${formatMoney(c.refundAmount, currency)}`
                  : "Same price"}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
