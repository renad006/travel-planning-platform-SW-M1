"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { api, ApiError } from "@/lib/api";
import { AuthCard, ErrorList, SubmitButton, TextField } from "./ui";

export default function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [sentMessage, setSentMessage] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setErrors([]);
    if (!email.trim()) {
      setErrors(["Enter your email."]);
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.post<{ message: string }>(
        "/api/auth/forgot-password",
        { email: email.trim() },
        { skipAuthRedirect: true },
      );
      setSentMessage(res.message);
    } catch (err) {
      setErrors(
        err instanceof ApiError ? err.messages : ["Something went wrong. Try again."],
      );
    } finally {
      setSubmitting(false);
    }
  }

  const footer = (
    <>
      Remembered it? <Link href="/login">Back to log in</Link>
    </>
  );

  if (sentMessage) {
    return (
      <AuthCard title="Check your email" footer={footer}>
        <div className="space-y-3 text-sm text-foreground">
          <p>{sentMessage}</p>
          <p className="text-muted-foreground">
            The link expires in 30 minutes and can be used once. A newer request
            replaces the older link.
          </p>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Forgot your password?"
      subtitle="Enter your email and we will send you a link to reset it."
      footer={footer}
    >
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <ErrorList messages={errors} />
        <TextField
          id="email"
          label="Email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <SubmitButton pending={submitting}>Send reset link</SubmitButton>
      </form>
    </AuthCard>
  );
}