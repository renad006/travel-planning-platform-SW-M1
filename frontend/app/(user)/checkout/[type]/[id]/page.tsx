import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CheckoutFlow } from "@/features/payments/components/CheckoutFlow";

export const metadata: Metadata = { title: "Checkout | Travel Platform" };

// Client-driven checkout (PAY-01, PAY-02, PAY-04). M3 and M4 redirect here after creating the hold.
export default async function CheckoutPage({ params }: { params: Promise<{ type: string; id: string }> }) {
  const { type, id } = await params;
  if (type !== "flight" && type !== "hotel") notFound();

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="mb-6 text-3xl font-bold text-foreground">Checkout</h1>
      <CheckoutFlow type={type} bookingId={id} />
    </main>
  );
}