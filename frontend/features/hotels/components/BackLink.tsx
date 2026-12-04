import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export function BackLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="group inline-flex items-center gap-2 self-start rounded-sm py-1 text-sm font-semibold text-brand-navy outline-none hover:text-brand-maroon focus-visible:ring-3 focus-visible:ring-ring"
    >
      <ArrowLeft aria-hidden strokeWidth={3} className="size-5 text-brand-maroon transition group-hover:-translate-x-1 motion-reduce:transform-none" />
      {children}
    </Link>
  );
}
