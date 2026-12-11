// FLT-19 / FLT-12b helpers for the passenger step. The backend repeats every check (GEN-13).
import type { PassengerInput, PassengerType, PoliciesSnapshot } from "./types";

export const PASSENGER_LABEL: Record<PassengerType, string> = {
  adult: "Adult (12+)",
  child: "Child (2-11)",
  infant: "Infant (under 2)",
};

/** Passenger slots from the counts chosen on the search page, adults first. */
export function emptyPassengers(counts: { adults: number; children: number; infants: number }): PassengerInput[] {
  const make = (type: PassengerType): PassengerInput => ({
    type,
    fullName: "",
    dateOfBirth: "",
    passportNumber: "",
    extraBags: 0,
    extraBagWeightKg: 0,
  });
  return [
    ...Array.from({ length: counts.adults }, () => make("adult")),
    ...Array.from({ length: counts.children }, () => make("child")),
    ...Array.from({ length: counts.infants }, () => make("infant")),
  ];
}

/** Whole years of age on `refDate` (both YYYY-MM-DD), same rule as the backend. */
export function ageOn(dateOfBirth: string, refDate: string): number {
  const [by, bm, bd] = dateOfBirth.split("-").map(Number);
  const [ry, rm, rd] = refDate.split("-").map(Number);
  let age = ry - by;
  if (rm < bm || (rm === bm && rd < bd)) age -= 1;
  return age;
}

export function typeForAge(age: number): PassengerType {
  if (age < 2) return "infant";
  if (age < 12) return "child";
  return "adult";
}

export type PassengerErrors = Partial<Record<keyof PassengerInput, string>>;

export interface BaggageRules {
  /** null when the airline sells no extra bags. */
  policy: Pick<PoliciesSnapshot, "extraBagPrice" | "maxExtraBags"> | null;
  /** Max weight per bag (kg) of the chosen cabin(s). */
  maxWeightKg: number;
}

/**
 * Field-level checks (GEN-02). `departureDate` is the local date at the origin airport,
 * `today` is passed in so this stays a pure function.
 */
export function validatePassenger(
  p: PassengerInput,
  departureDate: string,
  today: string,
  baggage: BaggageRules,
): PassengerErrors {
  const e: PassengerErrors = {};
  const name = p.fullName.trim();
  if (name.length < 2 || name.length > 100) e.fullName = "Enter the full name (2-100 characters).";

  if (!/^\d{4}-\d{2}-\d{2}$/.test(p.dateOfBirth)) {
    e.dateOfBirth = "Enter the date of birth.";
  } else if (p.dateOfBirth > today) {
    e.dateOfBirth = "The date of birth cannot be in the future.";
  } else {
    const actual = typeForAge(ageOn(p.dateOfBirth, departureDate));
    if (actual !== p.type) {
      e.dateOfBirth = `On the departure date this passenger is ${PASSENGER_LABEL[actual].toLowerCase()}, not ${PASSENGER_LABEL[p.type].toLowerCase()}. Go back to the search to change the passenger counts.`;
    }
  }

  if (!/^[A-Z0-9]{4,20}$/.test(p.passportNumber.trim().toUpperCase())) {
    e.passportNumber = "Passport / ID must be 4-20 letters or digits.";
  }

  const maxBags = baggage.policy?.maxExtraBags ?? 0;
  if (!Number.isInteger(p.extraBags) || p.extraBags < 0 || p.extraBags > maxBags) {
    e.extraBags = maxBags === 0 ? "This airline does not sell extra bags." : `Choose 0 to ${maxBags} extra bags.`;
  }
  const maxWeight = p.extraBags * baggage.maxWeightKg;
  if (p.extraBags === 0 && p.extraBagWeightKg > 0) {
    e.extraBagWeightKg = "Add a bag before entering a weight.";
  } else if (p.extraBags > 0 && (p.extraBagWeightKg <= 0 || p.extraBagWeightKg > maxWeight)) {
    e.extraBagWeightKg = `Enter the total weight, up to ${maxWeight} kg (${baggage.maxWeightKg} kg per bag).`;
  }
  return e;
}

/** Trims and upper-cases before sending. */
export function cleanPassenger(p: PassengerInput): PassengerInput {
  return {
    ...p,
    fullName: p.fullName.trim(),
    passportNumber: p.passportNumber.trim().toUpperCase(),
    extraBagWeightKg: p.extraBags > 0 ? p.extraBagWeightKg : 0,
  };
}
