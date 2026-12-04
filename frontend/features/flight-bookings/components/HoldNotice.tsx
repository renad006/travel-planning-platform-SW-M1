"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Countdown } from "@/components/ui/countdown";
import { primaryButton } from "../styles";

/** Pending Payment booking: hold timer + "Resume payment" while the hold lasts (FLT-22, PAY-01). */
export function HoldNotice({ bookingId, holdExpiresAt }: { bookingId: string; holdExpiresAt: string }) {
  const router = useRouter();
  const [expired, setExpired] = useState(false);

  const onExpire = useCallback(() => {
    setExpired(true);
    // the backend marks it Expired; reload the server data to show the new status
    window.setTimeout(() => router.refresh(), 3000);
  }, [router]);

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-brand-coffee/30 bg-brand-tan/20 p-5 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="font-semibold text-foreground">
          {expired ? "Your seat hold has expired" : "Your seats are held. Complete the payment to confirm."}
        </p>
        <p className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
          Time left <Countdown expiresAt={holdExpiresAt} onExpire={onExpire} />
        </p>
      </div>
      {expired ? (
        <Link href="/flights" className={primaryButton}>
          Search flights again
        </Link>
      ) : (
        <Link href={`/checkout/flight/${bookingId}`} className={primaryButton}>
          Resume payment
        </Link>
      )}
    </div>
  );
}
