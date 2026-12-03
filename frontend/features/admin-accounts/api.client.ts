import { api } from "@/lib/api";
import type { Account, AccountsQuery, Paginated } from "./types";

export function listAccounts(q: AccountsQuery) {
  const params = new URLSearchParams();
  params.set("page", String(q.page));
  params.set("limit", String(q.limit));
  if (q.search) params.set("search", q.search);
  if (q.role) params.set("role", q.role);
  if (q.status) params.set("status", q.status);
  return api.get<Paginated<Account>>(`/api/admin/accounts?${params.toString()}`);
}

export function suspendAccount(id: string) {
  return api.patch<Account>(`/api/admin/accounts/${id}/suspend`, {});
}

export function reactivateAccount(id: string) {
  return api.patch<Account>(`/api/admin/accounts/${id}/reactivate`, {});
}

export function resetUserPassword(id: string) {
  return api.post<Record<string, unknown>>(
    `/api/admin/users/${id}/reset-password`,
    {},
  );
}