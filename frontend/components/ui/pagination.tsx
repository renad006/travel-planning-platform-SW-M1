"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type Props = {
  page: number;
  limit: number;
  total: number;
  /** Use for client-side lists. */
  onPageChange?: (page: number) => void;
  /** Use for URL-driven lists: returns the href of a page. */
  hrefFor?: (page: number) => string;
};

const BASE =
  "inline-flex h-9 min-w-9 items-center justify-center rounded-full px-3 text-sm font-medium transition";
const IDLE = "border border-brand-tan text-foreground hover:bg-brand-tan/30";
const ACTIVE = "bg-brand-maroon text-white";
const DISABLED = "pointer-events-none opacity-40";

function PageItem({
  target,
  children,
  isActive,
  isDisabled,
  onPageChange,
  hrefFor,
}: {
  target: number;
  children: ReactNode;
  isActive?: boolean;
  isDisabled?: boolean;
  onPageChange?: (page: number) => void;
  hrefFor?: (page: number) => string;
}) {
  const cls = cn(BASE, isActive ? ACTIVE : IDLE, isDisabled && DISABLED);
  if (hrefFor) {
    return (
      <Link
        href={hrefFor(target)}
        className={cls}
        aria-current={isActive ? "page" : undefined}
        aria-disabled={isDisabled}
        tabIndex={isDisabled ? -1 : undefined}
      >
        {children}
      </Link>
    );
  }
  return (
    <button
      type="button"
      className={cls}
      disabled={isDisabled}
      aria-current={isActive ? "page" : undefined}
      onClick={() => onPageChange?.(target)}
    >
      {children}
    </button>
  );
}

export function Pagination({ page, limit, total, onPageChange, hrefFor }: Props) {
  const totalPages = Math.max(1, Math.ceil(total / Math.max(1, limit)));
  if (total === 0 || totalPages <= 1) return null;

  const pages: (number | "...")[] = [];
  for (let p = 1; p <= totalPages; p++) {
    if (p === 1 || p === totalPages || Math.abs(p - page) <= 1) pages.push(p);
    else if (pages[pages.length - 1] !== "...") pages.push("...");
  }

  const shared = { onPageChange, hrefFor };

  return (
    <nav
      aria-label="Pagination"
      className="flex flex-wrap items-center justify-center gap-2 py-4"
    >
      <PageItem {...shared} target={page - 1} isDisabled={page <= 1}>
        Previous
      </PageItem>
      {pages.map((p, i) =>
        p === "..." ? (
          <span key={`gap-${i}`} className="px-1 text-muted-foreground">
            ...
          </span>
        ) : (
          <PageItem {...shared} key={p} target={p} isActive={p === page}>
            {p}
          </PageItem>
        ),
      )}
      <PageItem {...shared} target={page + 1} isDisabled={page >= totalPages}>
        Next
      </PageItem>
    </nav>
  );
}