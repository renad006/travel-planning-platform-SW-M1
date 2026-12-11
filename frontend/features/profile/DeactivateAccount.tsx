"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { ErrorList } from "@/features/auth/ui";

export default function DeactivateAccount() {
  const router = useRouter();
  const { logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  async function onConfirm() {
    setBusy(true);
    setErrors([]);
    try {
      await api.delete("/api/users/me");
    } catch (err) {
      setOpen(false);
      setErrors(
        err instanceof ApiError ? err.messages : ["Something went wrong. Please try again."],
      );
      setBusy(false);
      return;
    }
    try {
      await logout();
    } catch {
      // the account is already deactivated, so the old session is gone anyway
    }
    router.replace("/login");
  }

  return (
    <section className="rounded-xl border border-brand-maroon/40 p-5">
      <h2 className="text-lg font-bold text-brand-maroon">Deactivate account</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Deactivating your account logs you out and you will no longer be able to log in. It is
        not possible while you have an upcoming confirmed booking.
      </p>
      <div className="mt-4 space-y-3">
        <ErrorList messages={errors} />
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="rounded-full border border-brand-maroon px-5 py-2 text-sm font-semibold text-brand-maroon transition hover:bg-brand-maroon hover:text-primary-foreground"
        >
          Deactivate my account
        </button>
      </div>
      <ConfirmDialog
        open={open}
        title="Deactivate your account?"
        description="You will be logged out and will no longer be able to log in."
        confirmLabel="Deactivate"
        cancelLabel="Keep my account"
        loading={busy}
        onConfirm={onConfirm}
        onCancel={() => setOpen(false)}
      />
    </section>
  );
}