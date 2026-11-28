import Link from "next/link";

/**
 * GEN-05: simple Previous / Next links for server-rendered lists (page size 10).
 * TODO: replace with Member 1's <Pagination page limit total /> once it is merged.
 */
export function PageLinks({
  page,
  totalPages,
  hrefFor,
}: {
  page: number;
  totalPages: number;
  hrefFor: (page: number) => string;
}) {
  if (totalPages <= 1) return null;
  const btn = "inline-flex h-9 items-center rounded-md border border-border px-3 text-sm font-medium hover:bg-muted";
  const off = "inline-flex h-9 items-center rounded-md border border-border px-3 text-sm text-muted-foreground opacity-50";
  return (
    <nav aria-label="Pagination" className="flex items-center justify-center gap-3">
      {page > 1 ? (
        <Link className={btn} href={hrefFor(page - 1)}>
          Previous
        </Link>
      ) : (
        <span className={off}>Previous</span>
      )}
      <span className="text-sm text-muted-foreground">
        Page {page} of {totalPages}
      </span>
      {page < totalPages ? (
        <Link className={btn} href={hrefFor(page + 1)}>
          Next
        </Link>
      ) : (
        <span className={off}>Next</span>
      )}
    </nav>
  );
}
