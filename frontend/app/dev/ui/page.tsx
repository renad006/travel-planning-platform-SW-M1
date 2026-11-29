"use client";

import { useState } from "react";
import { Pagination } from "@/components/ui/pagination";
import { EmptyState } from "@/components/ui/empty-state";
import { LoadingState } from "@/components/ui/loading-state";
import { ErrorState } from "@/components/ui/error-state";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { FormField } from "@/components/ui/form-field";
import { StatusBadge } from "@/components/ui/status-badge";
import { Countdown } from "@/components/ui/countdown";
import { ImageUploader } from "@/components/ui/image-uploader";
import { useToast } from "@/components/ui/toast";
import { formatDate, formatInZone, formatMoney } from "@/lib/format";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-3 border-b border-brand-tan/50 pb-8">
      <h2 className="text-xl font-bold text-brand-maroon">{title}</h2>
      {children}
    </section>
  );
}

export default function DevUiPage() {
  const toast = useToast();
  const [page, setPage] = useState(1);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [expiry] = useState(() => new Date(Date.now() + 2 * 60 * 1000));

  return (
    <div className="mx-auto max-w-3xl space-y-8 p-6">
      <h1 className="text-3xl font-bold text-brand-navy">Shared UI (temporary)</h1>

      <Section title="StatusBadge">
        <div className="flex flex-wrap gap-2">
          {["Confirmed", "Pending", "Cancelled", "Completed", "Draft", "Suspended"].map((s) => (
            <StatusBadge key={s} status={s} />
          ))}
        </div>
      </Section>

      <Section title="Toast">
        <div className="flex flex-wrap gap-2">
          <button className="rounded-full bg-brand-navy px-4 py-2 text-sm text-white" onClick={() => toast.success("Saved successfully")}>Success</button>
          <button className="rounded-full bg-brand-maroon px-4 py-2 text-sm text-white" onClick={() => toast.error("Something failed")}>Error</button>
          <button className="rounded-full bg-brand-steel px-4 py-2 text-sm text-white" onClick={() => toast.info("Heads up")}>Info</button>
        </div>
      </Section>

      <Section title="ConfirmDialog">
        <button className="rounded-full bg-brand-maroon px-4 py-2 text-sm text-white" onClick={() => setConfirmOpen(true)}>Open dialog</button>
        <ConfirmDialog
          open={confirmOpen}
          title="Cancel this booking?"
          description="This action cannot be undone."
          confirmLabel="Yes, cancel"
          onCancel={() => setConfirmOpen(false)}
          onConfirm={() => {
            setConfirmOpen(false);
            toast.success("Booking cancelled");
          }}
        />
      </Section>

      <Section title="Pagination">
        <Pagination page={page} limit={10} total={95} onPageChange={setPage} />
        <p className="text-center text-sm text-muted-foreground">Page {page}</p>
      </Section>

      <Section title="FormField">
        <FormField label="Email" htmlFor="demo-email" required error="Enter a valid email">
          <input id="demo-email" className="w-full rounded-lg border border-input px-3 py-2" />
        </FormField>
        <FormField label="Phone" htmlFor="demo-phone" hint="Optional">
          <input id="demo-phone" className="w-full rounded-lg border border-input px-3 py-2" />
        </FormField>
      </Section>

      <Section title="Countdown (2 min)">
        <Countdown expiresAt={expiry} onExpire={() => toast.info("Hold expired")} />
      </Section>

      <Section title="ImageUploader">
        <ImageUploader onFileSelected={setFile} />
        <p className="text-sm text-muted-foreground">Selected: {file ? file.name : "none"}</p>
      </Section>

      <Section title="Loading / Error / Empty">
        <LoadingState />
        <ErrorState message="Could not load flights." onRetry={() => toast.info("Retry clicked")} />
        <EmptyState title="No bookings yet" description="Your bookings will show up here." />
      </Section>

      <Section title="Format helpers">
        <ul className="space-y-1 text-sm">
          <li>formatMoney: {formatMoney(1250, "EGP")}</li>
          <li>formatDate: {formatDate("2026-12-10T08:30:00Z")}</li>
          <li>formatInZone (Cairo): {formatInZone("2026-12-10T08:30:00Z", "Africa/Cairo")}</li>
          <li>formatInZone (Tokyo): {formatInZone("2026-12-10T08:30:00Z", "Asia/Tokyo")}</li>
        </ul>
      </Section>
    </div>
  );
}