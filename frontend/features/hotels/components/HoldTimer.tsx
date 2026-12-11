"use client";

import { useRouter } from "next/navigation";
import { Countdown } from "@/components/ui/countdown";

/** Time left on the 10-minute hold (HTL-18); reloads the reservation when it runs out. */
export function HoldTimer({ expiresAt }: { expiresAt: string }) {
  const router = useRouter();
  return <Countdown expiresAt={expiresAt} onExpire={() => router.refresh()} />;
}
