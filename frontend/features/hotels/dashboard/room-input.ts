export type RoomValues = Record<"name" | "type" | "beds" | "maxOccupancy" | "pricePerNight", string>;

const positiveWhole = (value: string) => /^\d+$/.test(value.trim()) && Number(value) >= 1;

/** The backend's rules for a room (HTL-03, HTL-05), per field. `isNew` also checks name and type. */
export function roomErrors(values: RoomValues, isNew: boolean): Partial<RoomValues> {
  const errors: Partial<RoomValues> = {};
  if (isNew && !values.name.trim()) errors.name = "Enter a room name or number.";
  if (isNew && !values.type.trim()) errors.type = "Enter the room type.";
  if (!positiveWhole(values.beds)) errors.beds = "Beds must be a whole number, 1 or more.";
  if (!positiveWhole(values.maxOccupancy)) errors.maxOccupancy = "Guests must be a whole number, 1 or more.";
  if (!(Number(values.pricePerNight) > 0)) errors.pricePerNight = "Price must be more than 0.";
  return errors;
}

/** endDate is the checkout day, so it must be later than the start. Dates are "YYYY-MM-DD". */
export function rangeError(start: string, end: string): string | null {
  if (!start || !end) return "Choose both dates.";
  return end > start ? null : "The end date must be after the start date.";
}
