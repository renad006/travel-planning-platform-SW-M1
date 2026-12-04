import { sectionHeading, surface } from "../styles";

/** A titled card on the dashboard. */
export function Panel({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={`flex flex-col gap-5 p-6 sm:p-7 ${surface}`}>
      <div>
        <h2 className={sectionHeading}>{title}</h2>
        {hint && <p className="mt-1 text-sm text-brand-navy/80">{hint}</p>}
      </div>
      {children}
    </section>
  );
}
