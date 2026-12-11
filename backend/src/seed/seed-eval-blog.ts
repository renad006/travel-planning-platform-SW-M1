import { getModelToken } from '@nestjs/mongoose';
import { hash } from 'bcrypt';
import { Comment } from '../blog/schemas/comment.schema';
import { Like } from '../blog/schemas/like.schema';
import { Post, PostStatus } from '../blog/schemas/post.schema';
import { AccountStatus } from '../common/enums/account-status.enum';
import { Role } from '../common/enums/role.enum';
import { User } from '../users/schemas/user.schema';
import type { EvalCtx } from './seed-evaluation';

const PASSWORD = process.env.EVAL_PASSWORD ?? 'Eval1234';
const DAY = 86_400_000;

export async function seedBlog(ctx: EvalCtx) {
  const users = ctx.app.get(getModelToken(User.name));
  const posts = ctx.app.get(getModelToken(Post.name));
  const comments = ctx.app.get(getModelToken(Comment.name));
  const likes = ctx.app.get(getModelToken(Like.name));

  const ids: Record<string, any> = {};
  for (const k of ['u1', 'u2', 'u5', 'u6']) {
    const u = await users.findOne({ email: `${k}@eval.test` }).lean();
    if (!u) throw new Error(`${k}@eval.test is missing`);
    ids[k] = u._id;
  }

  // 11 extra travelers: authors and likers of the search set, reused for reviews (C8)
  const password = await hash(PASSWORD, 10);
  const bloggers = Array.from({ length: 11 }, (_, i) => `b${i + 1}`);
  for (const [i, k] of bloggers.entries()) {
    const email = `${k}@eval.test`;
    const u: any = await users.findOneAndUpdate(
      { email },
      {
        $set: {
          email, name: `Eval Traveler ${i + 1}`, password, role: Role.USER,
          status: AccountStatus.ACTIVE, failedLoginCount: 0, lockUntil: null,
          preferredCurrency: 'EGP', mustChangePassword: false, emailVerified: true,
          termsAcceptedAt: new Date(),
        },
      },
      { upsert: true, returnDocument: 'after' },
    );
    ids[k] = u._id;
  }

  async function post(k: string, author: string, title: string, body: string, tags: string[], daysAgo: number | null) {
    const filter = { authorId: ids[author], title: `Eval ${k} ${title}` };
    const draft = daysAgo === null;
    // images are never overwritten, so photos uploaded by hand stay
    const doc: any = await posts.findOneAndUpdate(
      filter,
      {
        $set: {
          ...filter, body, tags, isHidden: false,
          status: draft ? PostStatus.DRAFT : PostStatus.PUBLISHED,
          ...(draft ? {} : { publishedAt: new Date(Date.now() - daysAgo * DAY) }),
        },
        ...(draft ? { $unset: { publishedAt: 1 } } : {}),
      },
      { upsert: true, returnDocument: 'after' },
    );
    return doc._id;
  }

  const like = (postId: any, user: string) =>
    likes.updateOne(
      { postId, userId: ids[user] },
      { $set: { postId, userId: ids[user] } },
      { upsert: true },
    );
  const comment = (postId: any, user: string, text: string) =>
    comments.updateOne(
      { postId, authorId: ids[user], text },
      { $set: { postId, authorId: ids[user], text, isHidden: false } },
      { upsert: true },
    );
  // counters are taken from the real documents, like the app keeps them
  async function sync(k: string, postId: any) {
    const likeCount = await likes.countDocuments({ postId });
    const commentCount = await comments.countDocuments({ postId });
    await posts.updateOne(
      { _id: postId },
      { $set: { likeCount, commentCount, interactionScore: likeCount + commentCount } },
    );
    console.log(`${k}: score ${likeCount + commentCount}`);
  }

  await post('P1', 'u1', 'Draft Notes', 'Draft notes from Cairo.', ['egypt', 'travel'], null);
  console.log('P1: draft');

  const p2 = await post('P2', 'u1', 'Along the Nile', 'A walk along the Nile in Cairo.', ['egypt', 'nile'], 3);
  await comment(p2, 'u2', 'Eval C1: lovely photos!');
  await like(p2, 'u2'); // L1
  await comment(p2, 'u5', 'Eval U5 comment: thanks for sharing.');
  await sync('P2', p2);

  await sync('P3', await post('P3', 'u2', 'Pyramids Day', 'A day at the pyramids.', ['egypt'], 4));

  // P4-P14: search set. Scores 10..2, then P13 and P14 tie on 1 with different dates
  for (let i = 0; i < 11; i++) {
    const k = `P${i + 4}`;
    const author = bloggers[i];
    const id = await post(k, author, `Luxor Story ${i + 1}`, `Notes about Luxor, part ${i + 1}.`, ['luxor'], i + 1);
    const score = i < 9 ? 10 - i : 1;
    for (const liker of bloggers.filter((b) => b !== author).slice(0, score)) await like(id, liker);
    await sync(k, id);
  }

  await sync('P15', await post('P15', 'u5', 'Weekend Plans', 'My weekend in Cairo.', ['weekend'], 5));
  await sync('U6', await post('U6', 'u6', 'City Guide', 'A short guide to Cairo.', ['cairo'], 6));
}