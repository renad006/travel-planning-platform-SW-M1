type Tier = { daysBeforeDeparture: number; refundPercentage: number };

type Policies = {
  cancellationTiers?: Tier[];
  [key: string]: unknown;
};

// Handled together in the Baggage line, so they are not listed one by one
const BAGGAGE_KEYS = ["extraBagPrice", "maxExtraBags"];

function label(key: string) {
  return key
    .replace(/([A-Z])/g, " $1")
    .replace(/^./, (c) => c.toUpperCase());
}

function baggageText(policies: Policies): string | null {
  const price = Number(policies.extraBagPrice);
  const max = Number(policies.maxExtraBags);
  if (policies.maxExtraBags === undefined && policies.extraBagPrice === undefined) return null;
  if (!Number.isFinite(max) || max <= 0) return "No extra bags allowed";
  const bags = `${max} bag${max === 1 ? "" : "s"}`;
  return Number.isFinite(price)
    ? `Extra bag: EGP ${price.toFixed(2)} per bag, up to ${bags}`
    : `Extra bags: up to ${bags}`;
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

  const baggage = baggageText(policies);

  const others = Object.entries(policies).filter(
    ([k, v]) =>
      k !== "cancellationTiers" &&
      !BAGGAGE_KEYS.includes(k) &&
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

      {(baggage || others.length > 0) && (
        <ul className="space-y-1 text-muted-foreground">
          {baggage && <li>{baggage}</li>}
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