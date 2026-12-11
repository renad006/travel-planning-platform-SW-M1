import { NestFactory } from '@nestjs/core';
import { getConnectionToken, getModelToken } from '@nestjs/mongoose';
import { AppModule } from '../app.module';
import { AuditLog } from '../audit/schemas/audit-log.schema';
import { Comment } from '../blog/schemas/comment.schema';
import { Like } from '../blog/schemas/like.schema';
import { Post } from '../blog/schemas/post.schema';
import { Airline } from '../flights/schemas/airline.schema';
import { CabinInventory } from '../flights/schemas/cabin-inventory.schema';
import { Flight } from '../flights/schemas/flight.schema';
import { Hotel } from '../hotels/schemas/hotel.schema';
import { Room } from '../hotels/schemas/room.schema';
import { RoomAvailability } from '../hotels/schemas/room-availability.schema';
import { RoomBlock } from '../hotels/schemas/room-block.schema';
import { Itinerary } from '../itineraries/schemas/itinerary.schema';
import { Notification } from '../notifications/schemas/notification.schema';
import { Report } from '../reports/schemas/report.schema';
import { Review } from '../reviews/schemas/review.schema';
import { User } from '../users/schemas/user.schema';

// Deletes only what seed-evaluation.ts created. Run: npm run reset:eval -- --yes
async function run() {
  if (!process.argv.includes('--yes')) {
    console.log('Dry stop: this deletes all evaluation data. Re-run with --yes to confirm.');
    return;
  }
  const app = await NestFactory.createApplicationContext(AppModule, { logger: ['error'] });
  try {
    const m = (cls: { name: string }) => app.get(getModelToken(cls.name));
    const conn: any = app.get(getConnectionToken());
    const log = (what: string, r: any) => console.log(`${what}: ${r?.deletedCount ?? 0}`);

    const users = m(User);
    const evalUsers: any[] = await users.find({ email: /@eval\.test$/ }).select('_id').lean();
    const uids = evalUsers.map((u) => u._id);

    // posts, comments, likes
    const posts = m(Post);
    const pids = (await posts.find({ authorId: { $in: uids } }).select('_id').lean()).map((p: any) => p._id);
    log('likes', await m(Like).deleteMany({ $or: [{ userId: { $in: uids } }, { postId: { $in: pids } }] }));
    log('comments', await m(Comment).deleteMany({ $or: [{ authorId: { $in: uids } }, { postId: { $in: pids } }] }));
    log('posts', await posts.deleteMany({ _id: { $in: pids } }));

    // itineraries, reviews, reports, notifications, audit log
    log('itineraries', await m(Itinerary).deleteMany({ userId: { $in: uids } }));
    log('reviews', await m(Review).deleteMany({ userId: { $in: uids } }));
    log('reports', await m(Report).deleteMany({ reporterId: { $in: uids } }));
    log('notifications', await m(Notification).deleteMany({ userId: { $in: uids } }));
    log('audit', await m(AuditLog).deleteMany({ 'metadata.seed': 'eval' }));

    // bookings of eval users (payments are left untouched on purpose: Stripe evidence)
    for (const name of ['FlightBooking', 'HotelBooking']) {
      const model = conn.models[name];
      if (model) log(name, await model.deleteMany({ userId: { $in: uids } }));
    }

    // hotels
    const hotels = m(Hotel);
    const hids = (await hotels.find({ name: /^Eval / }).select('_id').lean()).map((h: any) => h._id);
    const rids = (await m(Room).find({ hotelId: { $in: hids } }).select('_id').lean()).map((r: any) => r._id);
    log('availability', await m(RoomAvailability).deleteMany({ roomId: { $in: rids } }));
    log('blocks', await m(RoomBlock).deleteMany({ roomId: { $in: rids } }));
    log('rooms', await m(Room).deleteMany({ _id: { $in: rids } }));
    log('hotels', await hotels.deleteMany({ _id: { $in: hids } }));

    // flights
    const airlines = m(Airline);
    const aids = (await airlines.find({ iataCode: { $in: ['E1', 'E2', 'E4'] } }).select('_id').lean()).map((a: any) => a._id);
    const fids = (await m(Flight).find({ airlineId: { $in: aids } }).select('_id').lean()).map((f: any) => f._id);
    log('cabins', await m(CabinInventory).deleteMany({ flightId: { $in: fids } }));
    log('flights', await m(Flight).deleteMany({ _id: { $in: fids } }));
    log('airlines', await airlines.deleteMany({ _id: { $in: aids } }));

    // users last (moderators M1-M5 are @eval.test too)
    log('users', await users.deleteMany({ _id: { $in: uids } }));
  } finally {
    await app.close();
  }
}
void run();