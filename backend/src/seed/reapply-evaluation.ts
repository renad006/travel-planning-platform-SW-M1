import { NestFactory } from '@nestjs/core';
import { getConnectionToken, getModelToken } from '@nestjs/mongoose';
import { createHash } from 'crypto';
import { AppModule } from '../app.module';
import { RefreshToken } from '../auth/schemas/refresh-token.schema';
import { BookingStatus } from '../common/enums/booking-status.enum';
import { Airline } from '../flights/schemas/airline.schema';
import { CabinClass, CabinInventory } from '../flights/schemas/cabin-inventory.schema';
import { Flight } from '../flights/schemas/flight.schema';
import { PassengerType, SegmentDirection, TripType } from '../flight-bookings/schemas/flight-booking.enums';
import { User } from '../users/schemas/user.schema';

// Re-creates what expires: U4 lock (15 min), S1 idle session, HOLD-F5 (10 min).
// Run right before the slot: npm run reapply:eval
const S1_RAW_TOKEN = 'eval-s1-idle-session-token';
const MIN = 60_000;

async function run() {
  const app = await NestFactory.createApplicationContext(AppModule, { logger: ['error'] });
  try {
    const m = (cls: { name: string }) => app.get(getModelToken(cls.name));
    const conn: any = app.get(getConnectionToken());
    const users = m(User);
    const now = Date.now();

    // ---- U4: locked for 15 more minutes
    await users.updateOne(
      { email: 'u4@eval.test' },
      { $set: { failedLoginCount: 5, lockUntil: new Date(now + 15 * MIN) } },
    );
    console.log('U4: locked until', new Date(now + 15 * MIN).toISOString());

    // ---- S1: U2 refresh token that expired 1 minute ago (inactive > 30 min)
    const u2: any = await users.findOne({ email: 'u2@eval.test' }).select('_id').lean();
    if (!u2) throw new Error('u2@eval.test is missing: run seed:eval first');
    await m(RefreshToken).updateOne(
      { tokenHash: createHash('sha256').update(S1_RAW_TOKEN).digest('hex') },
      { $set: { userId: u2._id, expiresAt: new Date(now - MIN) } },
      { upsert: true },
    );
    console.log(`S1: U2 idle session ready. refresh_token cookie value = ${S1_RAW_TOKEN}`);

    // ---- HOLD-F5: Pending Payment hold by U7 on F5 (EV105), 1 Economy seat, 10 minutes
    const u7: any = await users.findOne({ email: 'u7@eval.test' }).select('_id').lean();
    if (!u7) throw new Error('u7@eval.test is missing: run seed:eval first');
    const al: any = await m(Airline).findOne({ iataCode: 'E1' }).lean();
    const f5: any = al && (await m(Flight).findOne({ airlineId: al._id, flightNumber: 'EV105' }).lean());
    if (!f5) throw new Error('F5 (EV105) is missing: run seed:eval first');

    const bookings = conn.models['FlightBooking'];
    const cabins = m(CabinInventory);

    // remove an older hold of this script, giving its seat back
    const old: any[] = await bookings
      .find({ userId: u7._id, status: BookingStatus.PENDING_PAYMENT, 'segments.flightId': f5._id })
      .lean();
    for (const b of old) {
      await cabins.updateOne(
        { flightId: f5._id, cabinClass: CabinClass.ECONOMY, heldSeats: { $gte: b.seatCount } },
        { $inc: { heldSeats: -b.seatCount } },
      );
      await bookings.deleteOne({ _id: b._id });
    }

    await bookings.create({
      userId: u7._id,
      airlineId: f5.airlineId,
      tripType: TripType.ONE_WAY,
      segments: [{
        direction: SegmentDirection.OUTBOUND,
        flightId: f5._id,
        flightNumber: f5.flightNumber,
        cabinClass: CabinClass.ECONOMY,
        originAirport: f5.originAirport,
        destinationAirport: f5.destinationAirport,
        departureTime: f5.departureTime,
        arrivalTime: f5.arrivalTime,
        farePerSeat: 1000,
        fareSubtotal: 1000,
      }],
      passengers: [{
        type: PassengerType.ADULT,
        fullName: 'Eval Hold Passenger',
        dateOfBirth: new Date('1990-01-01T00:00:00Z'),
        passportNumber: 'EVALHOLD1',
        extraBags: 0,
        extraBagWeightKg: 0,
        fare: 1000,
        baggageFee: 0,
      }],
      seatCount: 1,
      status: BookingStatus.PENDING_PAYMENT,
      holdExpiresAt: new Date(now + 10 * MIN),
      currency: 'EGP',
      fareTotal: 1000,
      baggageTotal: 0,
      totalPrice: 1000,
      departureTime: f5.departureTime,
      endsAt: f5.arrivalTime,
    });
    await cabins.updateOne(
      { flightId: f5._id, cabinClass: CabinClass.ECONOMY },
      { $inc: { heldSeats: 1 } },
    );
    console.log('HOLD-F5: pending hold created, expires', new Date(now + 10 * MIN).toISOString());
  } finally {
    await app.close();
  }
}
void run();