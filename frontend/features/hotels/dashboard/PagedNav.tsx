"use client";

import { Pagination } from "@/components/ui/pagination";

/** The shared Pagination for server-rendered lists: server pages cannot pass it a function. */
export function PagedNav({ page, limit, total, path }: { page: number; limit: number; total: number; path: string }) {
  return <Pagination page={page} limit={limit} total={total} hrefFor={(to) => `${path}${path.includes("?") ? "&" : "?"}page=${to}`} />;
}
