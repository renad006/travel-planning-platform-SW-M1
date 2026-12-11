"use client";

import { useEffect, useState } from "react";
import { ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { LoadingState } from "@/components/ui/loading-state";
import { Pagination } from "@/components/ui/pagination";
import { useToast } from "@/components/ui/toast";
import {
  listAccounts,
  reactivateAccount,
  resetUserPassword,
  suspendAccount,
} from "../api.client";
import {
  ROLE_LABELS,
  STATUS_LABELS,
  type Account,
  type AccountRole,
  type AccountStatus,
  type Paginated,
} from "../types";

const LIMIT = 10;

type ActionKind = "suspend" | "reactivate" | "reset";
interface Pending {
  kind: ActionKind;
  account: Account;
}
interface Result {
  key: string;
  data?: Paginated<Account>;
  error?: string;
}

function errorMessage(e: unknown): string {
  if (e instanceof ApiError) return e.messages?.[0] ?? e.error ?? "Request failed";
  return "Something went wrong";
}

function findPassword(res: Record<string, unknown>): string | null {
  for (const [k, v] of Object.entries(res ?? {})) {
    if (/password/i.test(k) && typeof v === "string") return v;
  }
  return null;
}

const STATUS_STYLE: Record<AccountStatus, string> = {
  active: "bg-brand-tan text-brand-navy",
  suspended: "bg-brand-maroon text-background",
  deactivated: "border border-brand-coffee text-brand-coffee",
};

export default function AccountsManager() {
  const { user } = useAuth();
  const toast = useToast();

  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [role, setRole] = useState<AccountRole | "">("");
  const [status, setStatus] = useState<AccountStatus | "">("");
  const [reload, setReload] = useState(0);
  const [result, setResult] = useState<Result | null>(null);

  const [pending, setPending] = useState<Pending | null>(null);
  const [busy, setBusy] = useState(false);
  const [tempPassword, setTempPassword] = useState<{
    email: string;
    value: string | null;
  } | null>(null);

  const key = JSON.stringify([page, search, role, status, reload]);

  // debounce the search box
  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 400);
    return () => clearTimeout(t);
  }, [searchInput]);

  useEffect(() => {
    let cancelled = false;
    listAccounts({ page, limit: LIMIT, search, role, status })
      .then((data) => {
        if (!cancelled) setResult({ key, data });
      })
      .catch((e) => {
        if (!cancelled) setResult({ key, error: errorMessage(e) });
      });
    return () => {
      cancelled = true;
    };
  }, [key, page, search, role, status]);

  const loading = result?.key !== key;
  const data = result?.key === key ? result.data : undefined;
  const error = result?.key === key ? result.error : undefined;

  async function runAction() {
    if (!pending) return;
    const { kind, account } = pending;
    setBusy(true);
    try {
      if (kind === "suspend") {
        await suspendAccount(account._id);
        toast.success(`${account.name} suspended`);
      } else if (kind === "reactivate") {
        await reactivateAccount(account._id);
        toast.success(`${account.name} reactivated`);
      } else {
        const res = await resetUserPassword(account._id);
        setTempPassword({ email: account.email, value: findPassword(res) });
        toast.success("Password reset");
      }
      setReload((r) => r + 1);
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(false);
      setPending(null);
    }
  }

  async function copyPassword() {
    if (!tempPassword?.value) return;
    try {
      await navigator.clipboard.writeText(tempPassword.value);
      toast.success("Copied");
    } catch {
      toast.error("Could not copy, select and copy it manually");
    }
  }

  const dialogText: Record<ActionKind, { title: string; desc: string; label: string }> = {
    suspend: {
      title: "Suspend account?",
      desc: "A suspended account cannot log in. Existing bookings stay valid.",
      label: "Suspend",
    },
    reactivate: {
      title: "Reactivate account?",
      desc: "The account will be able to log in again.",
      label: "Reactivate",
    },
    reset: {
      title: "Reset password?",
      desc: "A temporary password is generated and shown once. The user must change it at next login.",
      label: "Reset password",
    },
  };

  const selectClass = "rounded-lg border border-brand-tan bg-background px-3 py-2 text-foreground cursor-pointer transition-all duration-200 hover:border-brand-navy outline-none focus:ring-2 focus:ring-brand-navy";
  
  return (
    <div>
      <div className="mb-6 flex flex-col gap-3 md:flex-row">
        <input
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Search by name or email"
          aria-label="Search accounts"
          className={`${selectClass} flex-1`}
        />
        <select
          value={role}
          onChange={(e) => {
            setRole(e.target.value as AccountRole | "");
            setPage(1);
          }}
          aria-label="Filter by role"
          className={selectClass}
        >
          <option value="">All roles</option>
          {(Object.keys(ROLE_LABELS) as AccountRole[]).map((r) => (
            <option key={r} value={r}>
              {ROLE_LABELS[r]}
            </option>
          ))}
        </select>
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value as AccountStatus | "");
            setPage(1);
          }}
          aria-label="Filter by status"
          className={selectClass}
        >
          <option value="">All statuses</option>
          {(Object.keys(STATUS_LABELS) as AccountStatus[]).map((s) => (
            <option key={s} value={s}>
              {STATUS_LABELS[s]}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <LoadingState />
      ) : error ? (
        <ErrorState message={error} onRetry={() => setReload((r) => r + 1)} />
      ) : !data || data.items.length === 0 ? (
        <EmptyState title="No accounts found" description="Try changing the search or filters." />
      ) : (
        <>
          <div className="overflow-x-auto rounded-xl border border-brand-tan">
            <table className="w-full text-left text-sm">
              <thead className="bg-brand-navy text-background">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Created</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((a) => {
                  const isSelf = a._id === user?._id;
                  const canSuspend =
                    a.status === "active" && a.role !== "admin" && !isSelf;
                  const canReactivate = a.status === "suspended" && !isSelf;
                  return (
                    <tr key={a._id} className="border-t border-brand-tan">
                      <td className="px-4 py-3 font-semibold text-brand-navy">
                        {a.name}
                        {isSelf ? " (you)" : ""}
                      </td>
                      <td className="px-4 py-3">{a.email}</td>
                      <td className="px-4 py-3">{ROLE_LABELS[a.role] ?? a.role}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${STATUS_STYLE[a.status]}`}
                        >
                          {STATUS_LABELS[a.status] ?? a.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {new Date(a.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-2">
                          {canSuspend && (
                            <button
                              onClick={() => setPending({ kind: "suspend", account: a })}
                            className="rounded-lg bg-brand-maroon px-3 py-1 text-xs font-semibold text-background cursor-pointer transition-all duration-200 hover:scale-105 hover:opacity-90 active:scale-95 shadow-sm"
                            >
                              Suspend
                            </button>
                          )}
                          {canReactivate && (
                            <button
                              onClick={() => setPending({ kind: "reactivate", account: a })}
                              className="rounded-lg bg-brand-navy px-3 py-1 text-xs font-semibold text-background cursor-pointer transition-all duration-200 hover:scale-105 hover:opacity-90 active:scale-95 shadow-sm"
                            >
                              Reactivate
                            </button>
                          )}
                          {!isSelf && (
                            <button
                              onClick={() => setPending({ kind: "reset", account: a })}
                             className="rounded-lg border border-brand-navy px-3 py-1 text-xs font-semibold text-brand-navy cursor-pointer transition-all duration-200 hover:bg-brand-navy hover:text-background hover:scale-105 active:scale-95 shadow-sm"
                            >
                              Reset password
                            </button>
                          )}
                          {a.status === "deactivated" && (
                            <span className="text-xs text-brand-coffee">
                              Deactivated by owner
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="mt-4">
            <Pagination
              page={data.page}
              limit={data.limit}
              total={data.total}
              onPageChange={setPage}
            />
          </div>
        </>
      )}

      <ConfirmDialog
        open={pending !== null}
        title={pending ? dialogText[pending.kind].title : ""}
        description={
          pending
            ? `${pending.account.name} (${pending.account.email}). ${dialogText[pending.kind].desc}`
            : ""
        }
        confirmLabel={pending ? dialogText[pending.kind].label : "Confirm"}
        loading={busy}
        onConfirm={runAction}
        onCancel={() => setPending(null)}
      />

      {tempPassword && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-navy/60 p-4">
          <div className="w-full max-w-md rounded-xl bg-background p-6 shadow-xl">
            <h2 className="mb-2 text-xl font-bold text-brand-navy">Temporary password</h2>
            <p className="mb-3 text-sm text-brand-coffee">
              For {tempPassword.email}. It is shown only once. Give it to the user, who must
              change it at next login.
            </p>
            {tempPassword.value ? (
              <code className="mb-4 block break-all rounded-lg bg-brand-tan px-3 py-2 text-brand-navy">
                {tempPassword.value}
              </code>
            ) : (
              <p className="mb-4 text-sm text-foreground">
                The password was reset, but it was not found in the response.
              </p>
            )}
            <div className="flex justify-end gap-2">
              {tempPassword.value && (
                <button
                  onClick={copyPassword}
                  className="rounded-lg border border-brand-navy px-4 py-2 text-sm font-semibold text-brand-navy cursor-pointer transition-all duration-200 hover:bg-brand-navy hover:text-background hover:scale-105 active:scale-95"
                >
                  Copy
                </button>
              )}
              <button
                onClick={() => setTempPassword(null)}
               className="rounded-lg bg-brand-navy px-4 py-2 text-sm font-semibold text-background cursor-pointer transition-all duration-200 hover:scale-105 hover:opacity-90 active:scale-95 shadow-sm"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}