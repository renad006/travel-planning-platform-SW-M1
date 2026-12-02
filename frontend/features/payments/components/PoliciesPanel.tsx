type Tier = { daysBeforeDeparture: number; refundPercentage: number };

type Policies = {
  cancellationTiers?: Tier[];
  [key: string]: unknown;
};

function label(key: string) {
  return key
    .replace(/([A-Z])/g, " $1")
    .replace(/^./, (c) => c.toUpperCase());
}

export function PoliciesPanel({
  policies,
  type,
}: {
  policies?: Policies | null;
  type?: "flight" | "hotel";
}) {
  if (!policies) return null;

  const when = type === "flight" ? "departure" : "check-in";
  const tiers = [...(policies.cancellationTiers ?? [])].sort(
    (a, b) => b.daysBeforeDeparture - a.daysBeforeDeparture,
  );

  const others = Object.entries(policies).filter(
    ([k, v]) =>
      k !== "cancellationTiers" &&
      (typeof v === "string" || typeof v === "number" || typeof v === "boolean"),
  );

  return (
    <div className="rounded-xl border border-brand-tan/60 bg-card p-4 text-sm">
      <h3 className="mb-2 font-semibold text-brand-navy">Policies</h3>

      {tiers.length > 0 && (
        <div className="mb-3">
          <p className="mb-1 font-medium text-brand-navy">Cancellation</p>
          <ul className="space-y-1 text-muted-foreground">
            {tiers.map((t, i) => {
              const prev = tiers[i - 1];
              const text =
                t.daysBeforeDeparture > 0
                  ? `${t.daysBeforeDeparture} or more days before ${when}`
                  : prev
                    ? `Less than ${prev.daysBeforeDeparture} days before ${when}`
                    : `Any time before ${when}`;
              return (
                <li key={i}>
                  {text}: <strong>{t.refundPercentage}% refund</strong>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {others.length > 0 && (
        <ul className="space-y-1 text-muted-foreground">
          {others.map(([k, v]) => (
            <li key={k}>
              {label(k)}: <strong>{String(v)}</strong>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default PoliciesPanel;