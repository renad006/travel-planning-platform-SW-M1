"use client";

import { useEffect, useState } from "react";
import { Pagination } from "@/components/ui/pagination";
import { getAuditLogs, type AuditLog, type AuditLogFilters } from "@/features/admin/api.client";

const ACTIONS = [
  "ACCOUNT_SUSPENDED",
  "ACCOUNT_REACTIVATED",
  "PASSWORD_RESET_BY_ADMIN",
  "MODERATOR_CREATED",
  "PROVIDER_DEACTIVATED",
  "PROVIDER_REACTIVATED",
  "CONTENT_MODERATED",
];
const TARGETS = ["user", "hotel", "airline", "post", "comment", "review", "itinerary"];
const field =
  "h-10 rounded-lg border border-brand-steel/30 bg-background px-3 text-sm text-brand-navy outline-none focus-visible:ring-2 focus-visible:ring-brand-navy/30";

type Result = { key: string; data: { items: AuditLog[]; total: number; limit: number } | null };

export default function AuditLogsPage() {
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState<AuditLogFilters>({});
  const [result, setResult] = useState<Result | null>(null);
  const key = JSON.stringify([page, filters]);

  useEffect(() => {
    let current = true;
    getAuditLogs(page, filters)
      .then((data) => current && setResult({ key, data }))
      .catch(() => current && setResult({ key, data: null }));
    return () => {
      current = false;
    };
  }, [key, page, filters]);

  // no result for the current page and filters yet
  const loading = result?.key !== key;
  const failed = !loading && result.data === null;
  const logs = result?.data?.items ?? [];
  const total = result?.data?.total ?? 0;
  const limit = result?.data?.limit ?? 10;

  // a changed filter starts again from page 1; an empty value is dropped
  const change = (name: keyof AuditLogFilters, value: string) => {
    setPage(1);
    setFilters((f) => ({ ...f, [name]: value || undefined }));
  };
  const hasFilters = Object.values(filters).some(Boolean);

  return (
    <div className="max-w-5xl mx-auto">
      <h1 className="text-3xl font-bold text-brand-navy mb-6">Audit Logs</h1>

      <div className="mb-6 flex flex-wrap items-end gap-3">
        <label className="flex flex-col gap-1 text-xs font-medium text-brand-navy/80">
          Action
          <select className={field} value={filters.action ?? ""} onChange={(e) => change("action", e.target.value)}>
            <option value="">All actions</option>
            {ACTIONS.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-xs font-medium text-brand-navy/80">
          Target
          <select className={field} value={filters.targetType ?? ""} onChange={(e) => change("targetType", e.target.value)}>
            <option value="">All targets</option>
            {TARGETS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-xs font-medium text-brand-navy/80">
          From
          <input type="date" className={field} value={filters.from ?? ""} onChange={(e) => change("from", e.target.value)} />
        </label>
        <label className="flex flex-col gap-1 text-xs font-medium text-brand-navy/80">
          To
          <input type="date" className={field} value={filters.to ?? ""} onChange={(e) => change("to", e.target.value)} />
        </label>
        {hasFilters && (
          <button
            type="button"
            onClick={() => {
              setPage(1);
              setFilters({});
            }}
            className="h-10 rounded-full border border-brand-steel/40 px-4 text-sm font-semibold text-brand-navy hover:bg-brand-tan/30"
          >
            Clear filters
          </button>
        )}
      </div>

      {failed ? (
        <div role="alert" className="py-10 text-center text-brand-maroon">
          Could not load the audit logs. Try again.
        </div>
      ) : loading ? (
        <div className="p-10 text-center text-brand-steel">Loading logs...</div>
      ) : logs.length === 0 ? (
        <div className="text-center py-20 border-2 border-dashed border-brand-steel/30 rounded-lg bg-background">
          <p className="text-brand-steel text-lg">
            {hasFilters ? "No actions match these filters." : "No admin actions have been logged yet."}
          </p>
        </div>
      ) : (
        <div className="bg-background border border-brand-steel/30 rounded-lg overflow-hidden shadow-sm overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="bg-brand-tan/30 text-brand-navy border-b border-brand-steel/30">
                <th className="p-4 font-semibold">Action</th>
                <th className="p-4 font-semibold">Target</th>
                <th className="p-4 font-semibold">Admin ID</th>
                <th className="p-4 font-semibold">Date</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log._id} className="border-b border-brand-steel/20 hover:bg-brand-tan/10 transition-colors">
                  <td className="p-4 text-brand-maroon font-bold text-sm">{log.action}</td>
                  <td className="p-4 text-brand-navy text-sm font-medium">
                    {log.targetType} <br />
                    <span className="text-xs text-brand-steel">{log.targetId}</span>
                  </td>
                  <td className="p-4 text-brand-coffee text-sm">{log.actorId}</td>
                  <td className="p-4 text-brand-steel text-sm">{new Date(log.timestamp).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination page={page} limit={limit} total={total} onPageChange={setPage} />
    </div>
  );
}
