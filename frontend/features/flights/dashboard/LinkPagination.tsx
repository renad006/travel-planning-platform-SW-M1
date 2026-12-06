"use client";

import { Pagination } from "@/components/ui/pagination";

type Props = {
  page: number;
  limit: number;
  total: number;
  /** e.g. "/dashboard/airline/flights" */
  basePath: string;
  /** extra query params kept on every page link, e.g. { status: "Scheduled" } */
  query?: Record<string, string | undefined>;
};

/**
 * Client wrapper around the shared Pagination.
 * Server pages cannot pass a function (hrefFor) to a client component,
 * so they pass plain data here and the link builder lives on the client side.
 */
export function LinkPagination({ page, limit, total, basePath, query = {} }: Props) {
  const hrefFor = (p: number) => {
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(query)) if (v) qs.set(k, v);
    qs.set("page", String(p));
    return `${basePath}?${qs.toString()}`;
  };
  return <Pagination page={page} limit={limit} total={total} hrefFor={hrefFor} />;
}
