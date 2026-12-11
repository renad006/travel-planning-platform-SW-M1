"use client";

import { Pagination } from "@/components/ui/pagination";
import type { BookingGroup } from "../types";

/** URL-driven pagination for /bookings/flights. A client wrapper because a server page
 *  cannot pass the hrefFor function to the shared (client) Pagination. */
export function BookingsPagination({ tab, page, limit, total }: { tab: BookingGroup; page: number; limit: number; total: number }) {
  return (
    <Pagination
      page={page}
      limit={limit}
      total={total}
      hrefFor={(p) => `/bookings/flights?tab=${tab}${p > 1 ? `&page=${p}` : ""}`}
    />
  );
}
