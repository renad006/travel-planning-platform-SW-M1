import { getModelToken } from '@nestjs/mongoose';
import { hash } from 'bcrypt';
import type { EvalCtx } from './seed-evaluation';
import { AccountStatus } from '../common/enums/account-status.enum';
import { ProviderType } from '../common/enums/provider-type.enum';
import { Role } from '../common/enums/role.enum';
import { Hotel } from '../hotels/schemas/hotel.schema';
import { Room } from '../hotels/schemas/room.schema';
import { RoomAvailability } from '../hotels/schemas/room-availability.schema';
import { RoomBlock } from '../hotels/schemas/room-block.schema';
import { User } from '../users/schemas/user.schema';

const DOMAIN = '@eval.test';
const PASSWORD = process.env.EVAL_PASSWORD ?? 'Eval1234';

export async function seedHotels(ctx: EvalCtx) {
  const hotels = ctx.app.get(getModelToken(Hotel.name));
  const rooms = ctx.app.get(getModelToken(Room.name));
  const availability = ctx.app.get(getModelToken(RoomAvailability.name));
  const blocks = ctx.app.get(getModelToken(RoomBlock.name));
  const users = ctx.app.get(getModelToken(User.name));

  const tiers = [
    { daysBefore: 7, refundPercent: 100 },
    { daysBefore: 3, refundPercent: 50 },
    { daysBefore: 1, refundPercent: 20 },
  ];

  // [room name, price per night]; every room is a double for 2 guests
  const specs = [
    {
      k: 'H1', name: 'Eval Nile Hotel', cityId: 'cairo', countryCode: 'EG', star: 4,
      rooms: [
        ['Room 101', 1000], ['Room 102', 1500], ['Room 103', 1200], ['Room 104', 1000],
        ['Room 105', 1000], ['Room 106', 2000], ['Room 107', 2000], ['Room 108', 900],
      ],
    },
    {
      k: 'H2', name: 'Eval Garden Hotel', cityId: 'cairo', countryCode: 'EG', star: 3,
      rooms: [['Room 201', 800], ['Room 202', 800]],
    },
    {
      // H4: Dubai replaces Luxor, which is not in the official reference data
      k: 'H4', name: 'Eval Creek Hotel', cityId: 'dubai', countryCode: 'AE', star: 4,
      rooms: [['Room 401', 900], ['Room 402', 900]],
    },
  ];

  const hotelIds: Record<string, unknown> = {};
  for (const s of specs) {
    // photos are not set here, so uploaded photos survive a re-run
    const hotel = await hotels.findOneAndUpdate(
      { name: s.name },
      {
        $set: {
          name: s.name, address: `1 Test Street, ${s.cityId}`, cityId: s.cityId,
          countryCode: s.countryCode, description: 'Synthetic evaluation hotel',
          starClass: s.star, amenities: ['WiFi', 'Breakfast', 'Parking'],
          checkInTime: '14:00', checkOutTime: '12:00',
          cancellationTiers: tiers, isActive: true,
        },
      },
      { upsert: true, returnDocument: 'after' },
    );
    hotelIds[s.k] = hotel._id;

    for (const [name, pricePerNight] of s.rooms) {
      const room = await rooms.findOneAndUpdate(
        { hotelId: hotel._id, name },
        {
          $set: {
            hotelId: hotel._id, name, pricePerNight, type: 'Double',
            beds: 2, maxOccupancy: 2, isActive: true,
          },
        },
        { upsert: true, returnDocument: 'after' },
      );
      // Nights D+1 to D+30 (endDate is the checkout day)
      await availability.deleteMany({ roomId: room._id });
      await availability.create({ roomId: room._id, startDate: ctx.day(1), endDate: ctx.day(31) });
      await blocks.deleteMany({ roomId: room._id });
      if (name === 'Room 105') {
        await blocks.create({ roomId: room._id, startDate: ctx.day(5), endDate: ctx.day(8) });
      }
    }
    console.log(`${s.k} ${s.name} (${s.cityId}): ${s.rooms.length} rooms`);
  }

  const password = await hash(PASSWORD, 10);
  for (const [key, name, k] of [
    ['m3', 'Eval M3 Hotel Moderator', 'H1'],
    ['m4', 'Eval M4 Hotel Moderator', 'H2'],
  ]) {
    const email = `${key}${DOMAIN}`;
    await users.updateOne(
      { email },
      {
        $set: {
          email, name, password, role: Role.HOTEL_MODERATOR, status: AccountStatus.ACTIVE,
          assignedProviderType: ProviderType.HOTEL, assignedProviderId: hotelIds[k],
          failedLoginCount: 0, lockUntil: null, preferredCurrency: 'EGP',
          mustChangePassword: false, emailVerified: true, termsAcceptedAt: new Date(),
        },
      },
      { upsert: true },
    );
  }
  console.log('Moderators M3 (H1) and M4 (H2) upserted');
}