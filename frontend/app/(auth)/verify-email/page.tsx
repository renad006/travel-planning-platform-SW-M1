import type { Metadata } from "next";
import VerifyEmail from "@/features/auth/VerifyEmail";

export const metadata: Metadata = { title: "Verify email | Travel Platform" };

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  return <VerifyEmail token={token} />;
}