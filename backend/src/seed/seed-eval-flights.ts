import { getModelToken } from '@nestjs/mongoose';
import { hash } from 'bcrypt';
import { DateTime } from 'luxon';
import type { EvalCtx } from './seed-evaluation';
import { AccountStatus } from '../common/enums/account-status.enum';
import { ProviderType } from '../common/enums/provider-type.enum';
import { Role } from '../common/enums/role.enum';
import { Airline } from '../flights/schemas/airline.schema';
import { CabinClass, CabinInventory } from '../flights/schemas/cabin-inventory.schema';
import { Flight, FlightStatus } from '../flights/schemas/flight.schema';
import { Airport } from '../reference-data/schemas/airport.schema';
import { User } from '../users/schemas/user.schema';

const DOMAIN = '@eval.test';
const PASSWORD = process.env.EVAL_PASSWORD ?? 'Eval1234';

const eco = (totalSeats: number) => ({
  cabinClass: CabinClass.ECONOMY, totalSeats, price: 1000, freeBags: 1, maxWeightKg: 23,
});
const biz = (totalSeats: number) => ({
  cabinClass: CabinClass.BUSINESS, totalSeats, price: 2000, freeBags: 2, maxWeightKg: 32,
});

export async function seedFlights(ctx: EvalCtx) {
  const airlines = ctx.app.get(getModelToken(Airline.name));
  const flights = ctx.app.get(getModelToken(Flight.name));
  const cabins = ctx.app.get(getModelToken(CabinInventory.name));
  const airports = ctx.app.get(getModelToken(Airport.name));
  const users = ctx.app.get(getModelToken(User.name));

  // ---- airports (official reference data only)
  const all: any[] = await airports.find().lean();
  const get = (c: string) => all.find((a) => a.iataCode === c);
    const cai = get('CAI');
  // The official reference data has no LXR: fall back to DXB as the "second" airport
  const lxr = get('LXR') ?? get('DXB');
  if (!cai || !lxr) throw new Error('CAI and a second airport must exist in Airports');
  const rest = all.filter((a) => ![cai.iataCode, lxr.iataCode].includes(a.iataCode));
  const other = get('RUH') ?? rest[0];
  const abroad = rest.find((a) => a.iataCode !== other.iataCode && a.timeZone !== cai.timeZone);
  if (!other || !abroad) throw new Error('Not enough airports in the reference data');

  // ---- airlines (C2)
  const policy = {
    baggagePolicy: { extraBagPrice: 200, maxExtraBags: 2 },
    cancellationPolicy: [
      { daysBeforeDeparture: 7, refundPercentage: 100 },
      { daysBeforeDeparture: 3, refundPercentage: 50 },
      { daysBeforeDeparture: 1, refundPercentage: 20 },
    ],
    isActive: true,
  };
  const al: Record<string, any> = {};
  for (const [k, name, iata] of [
    ['AL1', 'Eval Air One', 'E1'],
    ['AL2', 'Eval Air Two', 'E2'],
    ['AL4', 'Eval Air Four', 'E4'],
  ]) {
    al[k] = await airlines.findOneAndUpdate(
      { iataCode: iata },
      { $set: { name, iataCode: iata, ...policy } },
      { upsert: true, new: true },
    );
  }

  // ---- moderators M1, M2, M5
  const password = await hash(PASSWORD, 10);
  for (const [key, name, k] of [
    ['m1', 'Eval M1 Airline Moderator', 'AL1'],
    ['m2', 'Eval M2 Airline Moderator', 'AL2'],
    ['m5', 'Eval M5 Moderator For Suspension', 'AL4'],
  ]) {
    const email = `${key}${DOMAIN}`;
    await users.updateOne(
      { email },
      {
        $set: {
          email, name, password, role: Role.AIRLINE_MODERATOR, status: AccountStatus.ACTIVE,
          assignedProviderType: ProviderType.AIRLINE, assignedProviderId: al[k]._id,
          failedLoginCount: 0, lockUntil: null, preferredCurrency: 'EGP',
          mustChangePassword: false, emailVerified: true, termsAcceptedAt: new Date(),
        },
      },
      { upsert: true },
    );
  }

  // ---- flights (C3)
  const specs: any[] = [
    { k: 'F1', al: 'AL1', no: 'EV101', o: cai, d: lxr, n: 5, dur: 90, c: [eco(30), biz(10)] },
    { k: 'F2', al: 'AL1', no: 'EV102', o: lxr, d: cai, n: 9, dur: 90, c: [eco(30), biz(10)] },
    { k: 'F3', al: 'AL1', no: 'EV103', o: cai, d: other, n: 12, dur: 90, c: [eco(1)] },
    { k: 'F4', al: 'AL1', no: 'EV104', o: cai, d: other, n: 5, dur: 90, c: [eco(20)] },
    { k: 'F5', al: 'AL1', no: 'EV105', o: cai, d: other, n: 15, dur: 90, c: [eco(20)] },
    { k: 'F6', al: 'AL1', no: 'EV106', o: cai, d: other, n: -10, dur: 90, c: [eco(20)], past: true },
    { k: 'F7', al: 'AL1', no: 'EV107', o: cai, d: abroad, n: 10, dur: 240, c: [eco(20)] },
    { k: 'F8', al: 'AL2', no: 'EV108', o: cai, d: other, n: 6, dur: 90, c: [eco(20)] },
    { k: 'F9', al: 'AL4', no: 'EV109', o: cai, d: other, n: 7, dur: 90, c: [eco(20)] },
    { k: 'F10', al: 'AL2', no: 'EV110', o: other, d: cai, n: 5, dur: 90, c: [eco(20)] },
    { k: 'F11', al: 'AL2', no: 'EV111', o: cai, d: other, n: 8, dur: 90, c: [eco(20)] },
  ];

  for (const s of specs) {
    let dep: DateTime;
    if (s.past) {
      dep = DateTime.now().minus({ days: 10 }).setZone(s.o.timeZone);
    } else {
      const t = ctx.day(s.n);
      dep = DateTime.fromObject(
        { year: t.getUTCFullYear(), month: t.getUTCMonth() + 1, day: t.getUTCDate(), hour: 10 },
        { zone: s.o.timeZone },
      );
    }
    const arr = dep.plus({ minutes: s.dur });
    const flight = await flights.findOneAndUpdate(
      { airlineId: al[s.al]._id, flightNumber: s.no },
      {
        $set: {
          flightNumber: s.no, airlineId: al[s.al]._id,
          originAirport: s.o.iataCode, destinationAirport: s.d.iataCode,
          departureTime: dep.toUTC().toJSDate(), arrivalTime: arr.toUTC().toJSDate(),
          departureLocalDate: dep.toFormat('yyyy-MM-dd'),
          status: s.past ? FlightStatus.DEPARTED : FlightStatus.SCHEDULED,
        },
        $setOnInsert: { hasBookings: false },
      },
      { upsert: true, new: true },
    );
    for (const c of s.c) {
      const { cabinClass, ...vals } = c;
      await cabins.updateOne(
        { flightId: flight._id, cabinClass },
        { $set: vals, $setOnInsert: { heldSeats: 0, bookedSeats: 0 } },
        { upsert: true },
      );
    }
    console.log(`${s.k} ${s.no} ${s.o.iataCode}->${s.d.iataCode} local ${dep.toFormat("yyyy-MM-dd HH:mm ZZZZ")} | UTC ${dep.toUTC().toISO()}`);
  }
  console.log(`EMPTY route (no flights): ${lxr.iataCode} -> ${cai.iataCode} on ${ctx.day(3).toISOString().slice(0, 10)}`);
}