"use client";

import { useEffect, useState } from "react";
import { ApiError } from "@/lib/api";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { LoadingState } from "@/components/ui/loading-state";
import { Pagination } from "@/components/ui/pagination";
import { useToast } from "@/components/ui/toast";
import {
  listAdminAirlines,
  listAdminHotels,
  setProviderActive,
} from "../api.client";
import type { ProviderType } from "../types";

const LIMIT = 10;

interface Row {
  id: string;
  name: string;
  detail: string;
  isActive: boolean;
}

interface Result {
  key: string;
  rows?: Row[];
  total?: number;
  error?: string;
}

interface Pending {
  activate: boolean;
  type: ProviderType;
  row: Row;
}

function errorMessage(e: unknown): string {
  if (e instanceof ApiError) return e.messages?.[0] ?? e.error ?? "Request failed";
  return "Something went wrong";
}

export default function ProvidersManager() {
  const toast = useToast();

  const [tab, setTab] = useState<ProviderType>("hotel");
  const [page, setPage] = useState(1);
  const [reload, setReload] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [pending, setPending] = useState<Pending | null>(null);
  const [busy, setBusy] = useState(false);

  const key = JSON.stringify([tab, page, reload]);

  useEffect(() => {
    let cancelled = false;
    const request =
      tab === "hotel"
        ? listAdminHotels(page, LIMIT).then((r) => ({
            total: r.total,
            rows: r.items.map<Row>((h) => ({
              id: h._id,
              name: h.name,
              detail: `${h.cityId}, ${h.countryCode}`,
              isActive: h.isActive,
            })),
          }))
        : listAdminAirlines(page, LIMIT).then((r) => ({
            total: r.total,
            rows: r.items.map<Row>((a) => ({
              id: a._id,
              name: a.name,
              detail: a.iataCode,
              isActive: a.isActive,
            })),
          }));

    request
      .then(({ rows, total }) => {
        if (!cancelled) setResult({ key, rows, total });
      })
      .catch((e) => {
        if (!cancelled) setResult({ key, error: errorMessage(e) });
      });
    return () => {
      cancelled = true;
    };
  }, [key, tab, page]);

  const loading = result?.key !== key;
  const current = result?.key === key ? result : undefined;

  async function runAction() {
    if (!pending) return;
    const { activate, type, row } = pending;
    setBusy(true);
    try {
      await setProviderActive(type, row.id, activate);
      toast.success(`${row.name} ${activate ? "reactivated" : "deactivated"}`);
      setReload((r) => r + 1);
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(false);
      setPending(null);
    }
  }

   const tabClass = (active: boolean) =>
    `rounded-lg px-4 py-2 font-semibold cursor-pointer transition-all duration-200 hover:scale-105 active:scale-95 ${
      active
        ? "bg-brand-navy text-background shadow-sm"
        : "border border-brand-navy text-brand-navy hover:bg-brand-navy hover:text-background"
    }`;

  const detailHeader = tab === "hotel" ? "City" : "Code";

  return (
    <div>
      <div className="mb-6 flex gap-2" role="tablist">
        <button
          role="tab"
          aria-selected={tab === "hotel"}
          onClick={() => {
            setTab("hotel");
            setPage(1);
          }}
          className={tabClass(tab === "hotel")}
        >
          Hotels
        </button>
        <button
          role="tab"
          aria-selected={tab === "airline"}
          onClick={() => {
            setTab("airline");
            setPage(1);
          }}
          className={tabClass(tab === "airline")}
        >
          Airlines
        </button>
      </div>

      {loading ? (
        <LoadingState />
      ) : current?.error ? (
        <ErrorState message={current.error} onRetry={() => setReload((r) => r + 1)} />
      ) : !current?.rows || current.rows.length === 0 ? (
        <EmptyState
          title={tab === "hotel" ? "No hotels yet" : "No airlines yet"}
          description="Create one from the Create airline or hotel page."
        />
      ) : (
        <>
          <div className="overflow-x-auto rounded-xl border border-brand-tan">
            <table className="w-full text-left text-sm">
              <thead className="bg-brand-navy text-background">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">{detailHeader}</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {current.rows.map((row) => (
                  <tr key={row.id} className="border-t border-brand-tan">
                    <td className="px-4 py-3 font-semibold text-brand-navy">{row.name}</td>
                    <td className="px-4 py-3">{row.detail}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          row.isActive
                            ? "bg-brand-tan text-brand-navy"
                            : "border border-brand-coffee text-brand-coffee"
                        }`}
                      >
                        {row.isActive ? "Active" : "Deactivated"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {row.isActive ? (
                        <button
                          onClick={() => setPending({ activate: false, type: tab, row })}
                          className="rounded-lg bg-brand-maroon px-3 py-1 text-xs font-semibold text-background cursor-pointer transition-all duration-200 hover:scale-105 hover:opacity-90 active:scale-95 shadow-sm"
                        >
                          Deactivate
                        </button>
                      ) : (
                        <button
                          onClick={() => setPending({ activate: true, type: tab, row })}
                         className="rounded-lg bg-brand-navy px-3 py-1 text-xs font-semibold text-background cursor-pointer transition-all duration-200 hover:scale-105 hover:opacity-90 active:scale-95 shadow-sm"
                        >
                          Reactivate
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4">
            <Pagination
              page={page}
              limit={LIMIT}
              total={current.total ?? 0}
              onPageChange={setPage}
            />
          </div>
        </>
      )}

      <ConfirmDialog
        open={pending !== null}
        title={
          pending
            ? pending.activate
              ? `Reactivate this ${pending.type}?`
              : `Deactivate this ${pending.type}?`
            : ""
        }
        description={
          pending
            ? pending.activate
              ? `${pending.row.name} will be visible in search and can be booked again.`
              : `${pending.row.name} will be hidden from search and cannot be booked. Existing confirmed bookings stay valid, and its moderators are notified.`
            : ""
        }
        confirmLabel={pending?.activate ? "Reactivate" : "Deactivate"}
        loading={busy}
        onConfirm={runAction}
        onCancel={() => setPending(null)}
      />
    </div>
  );
}