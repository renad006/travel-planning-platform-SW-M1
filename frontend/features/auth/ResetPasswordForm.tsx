"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { api, ApiError } from "@/lib/api";
import { AuthCard, ErrorList, SubmitButton, TextField } from "./ui";

export default function ResetPasswordForm({ token }: { token?: string }) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [doneMessage, setDoneMessage] = useState<string | null>(null);

  const rules = [
    { ok: password.length >= 8 && password.length <= 72, label: "8 to 72 characters" },
    { ok: /[A-Za-z]/.test(password), label: "At least one letter" },
    { ok: /\d/.test(password), label: "At least one digit" },
  ];

  const footer = (
    <>
      Link expired? <Link href="/forgot-password">Request a new one</Link>
    </>
  );

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setErrors([]);
    if (!rules.every((r) => r.ok)) {
      setErrors([
        "Password must be at least 8 characters and include at least one letter and one digit",
      ]);
      return;
    }
    if (password !== confirm) {
      setErrors(["Passwords do not match."]);
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.post<{ message: string }>(
        "/api/auth/reset-password",
        { token, newPassword: password },
        { skipAuthRedirect: true },
      );
      setDoneMessage(res.message);
    } catch (err) {
      setErrors(
        err instanceof ApiError ? err.messages : ["Something went wrong. Try again."],
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (!token) {
    return (
      <AuthCard title="Reset link not valid" footer={footer}>
        <p className="text-sm text-foreground">
          This page needs the link from your reset email. Open the link again or
          request a new one.
        </p>
      </AuthCard>
    );
  }

  if (doneMessage) {
    return (
      <AuthCard title="Password reset">
        <div className="space-y-5">
          <p className="text-sm text-foreground">{doneMessage}</p>
          <Link
            href="/login"
            className="block w-full rounded-full bg-brand-maroon px-4 py-3 text-center text-sm font-semibold text-primary-foreground shadow-md transition hover:-translate-y-0.5 hover:shadow-lg hover:brightness-125"
          >
            Log in
          </Link>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Choose a new password"
      subtitle="Pick a password you have not used here before."
      footer={footer}
    >
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <ErrorList messages={errors} />
        <TextField
          id="password"
          label="New password"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <ul className="space-y-1 text-xs">
          {rules.map((r) => (
            <li
              key={r.label}
              className={r.ok ? "font-semibold text-brand-steel" : "text-muted-foreground"}
            >
              {r.ok ? "✓" : "○"} {r.label}
            </li>
          ))}
        </ul>
        <TextField
          id="confirm"
          label="Confirm new password"
          type="password"
          autoComplete="new-password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
        />
        <SubmitButton pending={submitting}>Reset password</SubmitButton>
      </form>
    </AuthCard>
  );
}