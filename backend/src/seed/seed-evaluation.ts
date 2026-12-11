import { NestFactory } from '@nestjs/core';
import { getModelToken } from '@nestjs/mongoose';
import { hash } from 'bcrypt';
import { AppModule } from '../app.module';
import { AccountStatus } from '../common/enums/account-status.enum';
import { Role } from '../common/enums/role.enum';
import { User } from '../users/schemas/user.schema';
import { seedFlights } from './seed-eval-flights';
import { seedHotels } from './seed-eval-hotels';
import { seedItineraries } from './seed-eval-itineraries';
import { seedBlog } from './seed-eval-blog';
import { seedAdmin } from './seed-eval-admin';
import { seedReviews } from './seed-eval-reviews';

// Everything the evaluation seed creates is recognisable by this email domain,
// so reset-evaluation.ts can delete exactly these records and nothing else.
export const EVAL_DOMAIN = '@eval.test';
export const EVAL_PASSWORD = process.env.EVAL_PASSWORD ?? 'Eval1234';

export interface EvalCtx {
  D: Date; // evaluation date (UTC midnight)
  day: (n: number) => Date; // D+n
  app: Awaited<ReturnType<typeof NestFactory.createApplicationContext>>;
}

function parseD(arg?: string): Date {
  if (!arg) {
    const t = new Date();
    return new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate()));
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(arg)) {
    throw new Error('Usage: npm run seed:eval -- YYYY-MM-DD');
  }
  return new Date(`${arg}T00:00:00Z`);
}

// C1: accounts (moderators M1-M5 are added with the providers in C2/C4).
// A1 (admin) already comes from the existing seed via ADMIN_EMAIL.
async function seedAccounts(ctx: EvalCtx) {
  const users = ctx.app.get(getModelToken(User.name));
  const password = await hash(EVAL_PASSWORD, 10);
  const now = new Date();
  const lock = new Date(now.getTime() + 15 * 60 * 1000);

  const rows: Record<string, unknown>[] = [
    { key: 'u1', name: 'Eval U1 Main Traveler' },
    { key: 'u2', name: 'Eval U2 Second Traveler' },
    { key: 'u3', name: 'Eval U3 Suspended', status: AccountStatus.SUSPENDED },
    { key: 'u4', name: 'Eval U4 Locked', failedLoginCount: 5, lockUntil: lock },
    { key: 'u5', name: 'Eval U5 Disposable' },
    { key: 'u6', name: 'Eval U6 For Suspension' },
    { key: 'u7', name: 'Eval U7 Admin Reset' },
  ];

  for (const { key, ...rest } of rows) {
    const email = `${key}${EVAL_DOMAIN}`;
    await users.updateOne(
      { email },
      {
        $set: {
          email,
          password,
          role: Role.USER,
          status: AccountStatus.ACTIVE,
          failedLoginCount: 0,
          lockUntil: null,
          preferredCurrency: 'EGP',
          mustChangePassword: false,
          emailVerified: true,
          termsAcceptedAt: now,
          ...rest,
        },
      },
      { upsert: true },
    );
  }
  console.log(`Eval accounts upserted: ${rows.length} (password: ${EVAL_PASSWORD})`);
}

async function run() {
  const D = parseD(process.argv[2]);
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error'],
  });
  const ctx: EvalCtx = {
    D,
    day: (n) => new Date(D.getTime() + n * 86_400_000),
    app,
  };
  try {
    console.log(`Seeding evaluation data for D = ${D.toISOString().slice(0, 10)}`);
    await seedAccounts(ctx);
    // C2-C8 are added here in the next steps
    await seedFlights(ctx);
    await seedHotels(ctx);
    await seedItineraries(ctx);
    await seedBlog(ctx);
    await seedAdmin(ctx);
    await seedReviews(ctx);
  } finally {
    await app.close();
  }
}
void run();