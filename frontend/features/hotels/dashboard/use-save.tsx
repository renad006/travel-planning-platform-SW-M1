"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useToast } from "@/components/ui/toast";
import { ApiError } from "@/lib/api";

/** Runs a change, shows the backend's messages if it is rejected, otherwise reloads the page data. */
export function useSave() {
  const router = useRouter();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  /** `then` replaces the reload, for example to leave a page whose data was deleted. */
  async function save(change: () => Promise<unknown>, success: string, then: () => void = () => router.refresh()) {
    setBusy(true);
    setErrors([]);
    try {
      await change();
      toast.success(success);
      then();
      return true;
    } catch (error) {
      setErrors(error instanceof ApiError ? error.messages : ["We could not reach the server. Try again."]);
      return false;
    } finally {
      setBusy(false);
    }
  }

  return { busy, errors, save };
}

export function SaveErrors({ errors }: { errors: string[] }) {
  if (errors.length === 0) return null;
  return (
    <ul role="alert" className="rounded-xl border border-destructive p-3 text-sm text-destructive">
      {errors.map((message) => (
        <li key={message}>{message}</li>
      ))}
    </ul>
  );
}
