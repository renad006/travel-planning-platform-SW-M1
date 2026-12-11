import { getModelToken } from '@nestjs/mongoose';
import { BookingStatus } from '../common/enums/booking-status.enum';
import { HotelBooking } from '../hotel-bookings/schemas/hotel-booking.schema';
import { Hotel } from '../hotels/schemas/hotel.schema';
import { Room } from '../hotels/schemas/room.schema';
import { Comment } from '../blog/schemas/comment.schema';
import { Report, ReportStatus, ReportTargetType } from '../reports/schemas/report.schema';
import { Review } from '../reviews/schemas/review.schema';
import { User } from '../users/schemas/user.schema';
import type { EvalCtx } from './seed-evaluation';

const DAY = 86_400_000;

export async function seedReviews(ctx: EvalCtx) {
  const users = ctx.app.get(getModelToken(User.name));
  const hotels = ctx.app.get(getModelToken(Hotel.name));
  const rooms = ctx.app.get(getModelToken(Room.name));
  const bookings = ctx.app.get(getModelToken(HotelBooking.name));
  const reviews = ctx.app.get(getModelToken(Review.name));
  const reports = ctx.app.get(getModelToken(Report.name));
  void Comment;

  const h1: any = await hotels.findOne({ name: 'Eval Nile Hotel' }).lean();
  if (!h1) throw new Error('H1 (Eval Nile Hotel) is missing');
  const r7: any = await rooms.findOne({ hotelId: h1._id, name: /107/ }).lean();
  if (!r7) throw new Error('Room 107 (R7) is missing');

  // 11 different users: U5 plus b1..b10
  const reviewers = ['u5', ...Array.from({ length: 10 }, (_, i) => `b${i + 1}`)];
  const ratings = [4, 5, 4, 3, 5, 4, 2, 5, 4, 3, 5];
  const reviewIds: any[] = [];

  for (const [i, k] of reviewers.entries()) {
    const u: any = await users.findOne({ email: `${k}@eval.test` }).lean();
    if (!u) throw new Error(`${k}@eval.test is missing`);
    const checkOut = new Date(ctx.D.getTime() - (i + 2) * DAY);
    const checkIn = new Date(checkOut.getTime() - DAY);
    const reference = `EVALREV-${i + 1}`;
    const price = r7.pricePerNight;

    await bookings.updateOne(
      { reference },
      {
        $set: {
          reference, userId: u._id, hotelId: h1._id,
          rooms: [{ roomId: r7._id, adults: 1, childrenAges: [], pricePerNight: price }],
          checkIn, checkOut, totalPrice: price, currency: 'EGP',
          status: BookingStatus.COMPLETED, confirmedAt: checkIn,
        },
      },
      { upsert: true },
    );
    const b: any = await bookings.findOne({ reference }).lean();

    await reviews.updateOne(
      { bookingId: b._id },
      {
        $set: {
          bookingId: b._id, hotelId: h1._id, userId: u._id, rating: ratings[i],
          text: `Eval review ${i + 1}: a pleasant stay at the Nile hotel.`,
        },
      },
      { upsert: true },
    );
    const rv: any = await reviews.findOne({ bookingId: b._id }).lean();
    reviewIds.push(rv._id);
  }

  // keep the hotel's average in sync, like the app does (HTL-23)
  const all: any[] = await reviews.find({ hotelId: h1._id }).lean();
  const avg = all.reduce((s, r) => s + r.rating, 0) / all.length;
  await hotels.updateOne(
    { _id: h1._id },
    { $set: { avgRating: Math.round(avg * 10) / 10, ratingCount: all.length } },
  );
  console.log(`RV1: ${reviewIds.length} reviews on H1 (incl. U5), avg ${avg.toFixed(1)}, total on H1 ${all.length}`);

  // REP3: open report on a review in RV1, by U2 on the review of b1
  const u2: any = await users.findOne({ email: 'u2@eval.test' }).lean();
  await reports.updateOne(
    { reporterId: u2._id, targetType: ReportTargetType.REVIEW, targetId: reviewIds[1] },
    {
      $set: {
        reporterId: u2._id, targetType: ReportTargetType.REVIEW, targetId: reviewIds[1],
        reason: 'Eval: fake review', status: ReportStatus.OPEN,
      },
      $unset: { resolvedBy: 1, resolvedAt: 1, resolutionNote: 1 },
    },
    { upsert: true },
  );
  console.log('REP3: open report on a review');
}