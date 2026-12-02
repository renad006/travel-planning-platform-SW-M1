import { PaymentDetail } from "@/features/payments/components/PaymentDetail";

export default async function PaymentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="mb-6 text-3xl font-bold text-brand-navy">Payment details</h1>
      <PaymentDetail paymentId={id} />
    </main>
  );
}