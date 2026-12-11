"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { homeForRole } from "@/lib/types";
import { FormField } from "@/components/ui/form-field";
import { LoadingState } from "@/components/ui/loading-state";
import { useToast } from "@/components/ui/toast";

type Errors = { current?: string; next?: string; confirm?: string; general?: string[] };

const INPUT =
  "w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none transition focus:ring-2 focus:ring-ring";

function mapMessages(messages: string[]): Errors {
  const errors: Errors = {};
  for (const message of messages) {
    const m = message.toLowerCase();
    if (m.includes("different") || m.includes("at least 8") || m.includes("letter") || m.includes("digit")) {
      errors.next = errors.next ?? message;
    } else if (m.includes("current")) {
      errors.current = errors.current ?? message;
    } else {
      (errors.general ??= []).push(message);
    }
  }
  return errors;
}

export default function ChangePasswordForm() {
  const router = useRouter();
  const toast = useToast();
  const { user, loading, refresh } = useAuth();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);

  if (loading || !user) return <LoadingState />;

  const mandatory = user.mustChangePassword;
  const rules = [
    { label: "8 to 72 characters", ok: newPassword.length >= 8 && newPassword.length <= 72 },
    { label: "At least one letter", ok: /[A-Za-z]/.test(newPassword) },
    { label: "At least one digit", ok: /\d/.test(newPassword) },
  ];

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (submitting || !user) return;

    const next: Errors = {};
    if (!currentPassword) next.current = "Current password is required";
    if (newPassword !== confirmPassword) next.confirm = "Passwords do not match";
    if (next.current || next.confirm) {
      setErrors(next);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      await api.patch("/api/auth/change-password", { currentPassword, newPassword });
      await refresh();
      toast.success("Password changed successfully");
      if (mandatory) {
        router.replace(homeForRole(user.role));
      } else {
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      }
    } catch (err) {
      if (err instanceof ApiError) setErrors(mapMessages(err.messages));
      else setErrors({ general: ["Something went wrong. Please try again."] });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-brand-tan/60 bg-background shadow-lg">
      <div className="h-1.5 bg-brand-maroon" />
      <form onSubmit={onSubmit} noValidate className="space-y-5 p-6 sm:p-8">
        <div>
          <h1 className="text-2xl font-bold text-brand-navy">Change password</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Choose a new password for your account.
          </p>
        </div>

        {mandatory && (
          <div role="status" className="rounded-xl border border-brand-maroon/30 bg-brand-maroon/5 p-3 text-sm text-brand-maroon">
            You must change your temporary password before you can continue.
          </div>
        )}

        {errors.general && (
          <div role="alert" className="rounded-xl border border-brand-maroon/30 bg-brand-maroon/5 p-3 text-sm text-brand-maroon">
            {errors.general.map((m) => (
              <p key={m}>{m}</p>
            ))}
          </div>
        )}

        <FormField label="Current password" htmlFor="currentPassword" required error={errors.current}>
          <input
            id="currentPassword"
            type="password"
            autoComplete="current-password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            aria-invalid={!!errors.current}
            className={INPUT}
          />
        </FormField>

        <FormField label="New password" htmlFor="newPassword" required error={errors.next}>
          <input
            id="newPassword"
            type="password"
            autoComplete="new-password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            aria-invalid={!!errors.next}
            className={INPUT}
          />
        </FormField>

        <ul className="space-y-1 text-xs">
          {rules.map((r) => (
            <li key={r.label} className={r.ok ? "font-medium text-brand-navy" : "text-muted-foreground"}>
              {r.ok ? "✓" : "○"} {r.label}
            </li>
          ))}
        </ul>

        <FormField label="Confirm new password" htmlFor="confirmPassword" required error={errors.confirm}>
          <input
            id="confirmPassword"
            type="password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            aria-invalid={!!errors.confirm}
            className={INPUT}
          />
        </FormField>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-full bg-brand-maroon px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
        >
          {submitting ? "Saving..." : "Change password"}
        </button>
      </form>
    </div>
  );
}