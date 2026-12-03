"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { AuthCard, ErrorList } from "./ui";

type Status = "verifying" | "done" | "failed";

export default function VerifyEmail({ token }: { token?: string }) {
  const { refresh } = useAuth();
  const started = useRef(false);
  const [status, setStatus] = useState<Status>(token ? "verifying" : "failed");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<string[]>(
    token ? [] : ["This page needs the link from your verification email."],
  );

  useEffect(() => {
    // The token is single-use, so post it only once.
    if (!token || started.current) return;
    started.current = true;
    (async () => {
      try {
        const res = await api.post<{ message: string }>(
          "/api/auth/verify-email",
          { token },
          { skipAuthRedirect: true },
        );
        setMessage(res.message);
        setStatus("done");
        await refresh();
      } catch (err) {
        setErrors(
          err instanceof ApiError ? err.messages : ["Something went wrong. Try again."],
        );
        setStatus("failed");
      }
    })();
  }, [token, refresh]);

  if (status === "verifying") {
    return (
      <AuthCard title="Verifying your email">
        <p className="text-sm text-foreground">Please wait a moment...</p>
      </AuthCard>
    );
  }

  if (status === "done") {
    return (
      <AuthCard title="Email verified">
        <div className="space-y-5">
          <p className="text-sm text-foreground">{message}</p>
          <Link
            href="/"
            className="block w-full rounded-full bg-brand-maroon px-4 py-3 text-center text-sm font-semibold text-primary-foreground shadow-md transition hover:-translate-y-0.5 hover:shadow-lg hover:brightness-125"
          >
            Continue
          </Link>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Verification failed"
      footer={
        <>
          Need a new link? <Link href="/login">Log in</Link> and use Resend email.
        </>
      }
    >
      <ErrorList messages={errors} />
    </AuthCard>
  );
}