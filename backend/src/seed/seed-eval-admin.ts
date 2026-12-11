import { getModelToken } from '@nestjs/mongoose';
import { AuditLog } from '../audit/schemas/audit-log.schema';
import { Comment } from '../blog/schemas/comment.schema';
import { Like } from '../blog/schemas/like.schema';
import { Post } from '../blog/schemas/post.schema';
import { Role } from '../common/enums/role.enum';
import { Itinerary } from '../itineraries/schemas/itinerary.schema';
import { Notification } from '../notifications/schemas/notification.schema';
import { Report, ReportStatus, ReportTargetType } from '../reports/schemas/report.schema';
import { User } from '../users/schemas/user.schema';
import type { EvalCtx } from './seed-evaluation';

// Free-text names, rename here if your services use others
const ACTIONS = {
  suspended: 'ACCOUNT_SUSPENDED',
  reactivated: 'ACCOUNT_REACTIVATED',
  modCreated: 'MODERATOR_CREATED',
};
const NOTIF = {
  confirmed: 'BOOKING_CONFIRMED',
  cancelled: 'BOOKING_CANCELLED',
  schedule: 'FLIGHT_SCHEDULE_CHANGED',
};

export async function seedAdmin(ctx: EvalCtx) {
  const users = ctx.app.get(getModelToken(User.name));
  const posts = ctx.app.get(getModelToken(Post.name));
  const comments = ctx.app.get(getModelToken(Comment.name));
  const likes = ctx.app.get(getModelToken(Like.name));
  const itineraries = ctx.app.get(getModelToken(Itinerary.name));
  const reports = ctx.app.get(getModelToken(Report.name));
  const audit = ctx.app.get(getModelToken(AuditLog.name));
  const notifications = ctx.app.get(getModelToken(Notification.name));

  const admin: any = await users.findOne({ role: Role.ADMIN }).lean();
  if (!admin) throw new Error('No admin account found (run the normal seed first)');

  const ids: Record<string, any> = {};
  for (const k of ['u1', 'u2', 'u3', 'u5', 'u7', 'b1', 'b2', 'm1']) {
    const u: any = await users.findOne({ email: `${k}@eval.test` }).lean();
    if (!u) throw new Error(`${k}@eval.test is missing`);
    ids[k] = u._id;
  }
  const postId = async (k: string) => {
    const p: any = await posts.findOne({ title: new RegExp(`^Eval ${k} `) }).lean();
    if (!p) throw new Error(`Post ${k} is missing`);
    return p._id;
  };
  const p2 = await postId('P2');
  const p3 = await postId('P3');
  const p5 = await postId('P5');
  await postId('P6'); // MOD1: must exist, stays unreported

  const addComment = async (postId: any, user: string, text: string) => {
    await comments.updateOne(
      { postId, authorId: ids[user], text },
      { $set: { postId, authorId: ids[user], text, isHidden: false } },
      { upsert: true },
    );
    return (await comments.findOne({ postId, authorId: ids[user], text }).lean())._id;
  };
  const sync = async (id: any) => {
    const likeCount = await likes.countDocuments({ postId: id });
    const commentCount = await comments.countDocuments({ postId: id });
    await posts.updateOne({ _id: id }, { $set: { likeCount, commentCount, interactionScore: likeCount + commentCount } });
  };

  // C2 on P2 (reported), C3 on P3 (MOD1, not reported)
  const c2 = await addComment(p2, 'b1', 'Eval C2: this comment is reported.');
  await addComment(p3, 'b2', 'Eval C3: comment for direct moderation.');
  await sync(p2);
  await sync(p3);
  console.log('C2 on P2, C3 on P3 (P2 and P3 counters re-synced)');

  const i7: any = await itineraries.findOne({ title: 'Eval I7 U2 Public Trip' }).lean();
  if (!i7) throw new Error('I7 is missing');

  // REP1, REP2, REP4 (REP3 comes with the reviews in C8)
  const rep = async (k: string, reporter: string, targetType: ReportTargetType, targetId: any, reason: string) => {
    await reports.updateOne(
      { reporterId: ids[reporter], targetType, targetId },
      {
        $set: { reporterId: ids[reporter], targetType, targetId, reason, status: ReportStatus.OPEN },
        $unset: { resolvedBy: 1, resolvedAt: 1, resolutionNote: 1 },
      },
      { upsert: true },
    );
    console.log(`${k}: open report on ${targetType}`);
  };
  await rep('REP1', 'u2', ReportTargetType.POST, p5, 'Eval: spam content');
  await rep('REP2', 'u5', ReportTargetType.COMMENT, c2, 'Eval: offensive comment');
  await rep('REP4', 'u1', ReportTargetType.ITINERARY, i7._id, 'Eval: misleading itinerary');

  // LOG1: 3 earlier admin actions
  const logs = [
    [ACTIONS.suspended, 'user', ids.u3],
    [ACTIONS.reactivated, 'user', ids.u7],
    [ACTIONS.modCreated, 'user', ids.m1],
  ] as const;
  for (const [action, targetType, target] of logs) {
    const targetId = String(target);
    await audit.updateOne(
      { actorId: String(admin._id), action, targetType, targetId },
      { $set: { actorId: String(admin._id), actorRole: Role.ADMIN, action, targetType, targetId, metadata: { seed: 'eval' } } },
      { upsert: true },
    );
  }
  console.log('LOG1: 3 audit entries');

  // NOT1: 3 unread notifications for U1
  const notes = [
    [NOTIF.confirmed, 'Booking confirmed', 'Your flight booking is confirmed.'],
    [NOTIF.cancelled, 'Booking cancelled', 'Your booking was cancelled and a refund was issued.'],
    [NOTIF.schedule, 'Schedule change', 'The departure time of your flight has changed.'],
  ];
  for (const [type, title, message] of notes) {
    await notifications.updateOne(
      { userId: ids.u1, type },
      { $set: { userId: ids.u1, type, title, message, read: false } },
      { upsert: true },
    );
  }
  console.log('NOT1: 3 unread notifications for U1');
}