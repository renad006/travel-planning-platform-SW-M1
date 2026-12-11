import { getModelToken } from '@nestjs/mongoose';
import { Itinerary } from '../itineraries/schemas/itinerary.schema';
import { buildItineraryClone } from '../itineraries/sharing/itinerary-clone';
import { User } from '../users/schemas/user.schema';
import type { EvalCtx } from './seed-evaluation';

const act = (name: string, cost?: number, currency = 'EGP') => ({
  name,
  time: '10:00',
  images: [] as string[],
  ...(cost === undefined ? {} : { cost, currency }),
});
const entry = (category: string, amount: number, currency = 'EGP') => ({ category, amount, currency });
const ride = (amount: number, fromCity = 'Cairo', toCity = 'Cairo') => ({
  mode: 'train', fromCity, toCity, amount, currency: 'EGP',
});
const day = (city: string, extra: Record<string, unknown> = {}) => ({
  city,
  notes: `Plan for ${city}`,
  activities: [act(city === 'Dubai' ? 'Burj Khalifa Observation Deck' : 'Giza Pyramids and Sphinx')],
  ...extra,
});
const number = (days: any[]) => days.map((d, i) => ({ ...d, dayNumber: i + 1 }));
const cairoDays = (n: number) => Array.from({ length: n }, () => day('Cairo'));

export async function seedItineraries(ctx: EvalCtx) {
  const itineraries = ctx.app.get(getModelToken(Itinerary.name));
  const users = ctx.app.get(getModelToken(User.name));

  const ids: Record<string, any> = {};
  for (const k of ['u1', 'u2', 'u5']) {
    const u = await users.findOne({ email: `${k}@eval.test` }).lean();
    if (!u) throw new Error(`${k}@eval.test is missing`);
    ids[k] = u._id;
  }

  const specs = [
    {
      k: 'I1', u: 'u1', title: 'Eval I1 Cairo and Dubai', visibility: 'private',
      countries: ['Egypt', 'United Arab Emirates'],
      days: [day('Cairo'), day('Cairo'), day('Dubai'), day('Dubai')],
    },
    {
      k: 'I2', u: 'u1', title: 'Eval I2 Nile Discovery', visibility: 'public', countries: ['Egypt'],
      days: [
        day('Cairo', { budgetEntries: [entry('food', 400)], transportCosts: [ride(150)] }),
        day('Cairo', { budgetEntries: [entry('accommodation', 1500)] }),
        ...cairoDays(3),
      ],
    },
    {
      k: 'I3', u: 'u1', title: 'Eval I3 Sixty Days', visibility: 'public', countries: ['Egypt'],
      days: cairoDays(60),
    },
    {
      // total must be exactly 4500 EGP
      k: 'I4', u: 'u1', title: 'Eval I4 Budget', visibility: 'private', countries: ['Egypt'],
      days: [
        {
          city: 'Cairo',
          activities: [act('Giza Pyramids and Sphinx', 700)],
          budgetEntries: [entry('food', 500), entry('accommodation', 2000), entry('in-city-transport', 300)],
          transportCosts: [ride(1000)],
        },
      ],
    },
    {
      k: 'I5', u: 'u1', title: 'Eval I5 Mixed Currency', visibility: 'private', countries: ['Egypt'],
      days: [
        {
          city: 'Cairo',
          activities: [act('Giza Pyramids and Sphinx', 50, 'USD')],
          budgetEntries: [entry('food', 1000)],
        },
      ],
    },
    {
      k: 'I6', u: 'u5', title: 'Eval I6 U5 Public Trip', visibility: 'public', countries: ['Egypt'],
      days: cairoDays(2),
    },
    {
      k: 'I7', u: 'u2', title: 'Eval I7 U2 Public Trip', visibility: 'public', countries: ['Egypt'],
      days: cairoDays(2),
    },
  ];

  let i3Id: any;
  for (const s of specs) {
    const filter = { userId: ids[s.u], title: s.title };
    const days = number(s.days);

    // keep photos uploaded by hand when the seed is run again
    const old: any = await itineraries.findOne(filter).lean();
    for (const d of days) {
      const oldDay = old?.days.find((x: any) => x.dayNumber === d.dayNumber);
      for (const a of d.activities ?? []) {
        a.images = oldDay?.activities.find((x: any) => x.name === a.name)?.images ?? [];
      }
    }

    const doc: any = await itineraries.findOneAndUpdate(
      filter,
      {
        $set: {
          ...filter, countries: s.countries, startDate: ctx.day(5),
          visibility: s.visibility, isHidden: false, days,
        },
      },
      { upsert: true, returnDocument: 'after' },
    );
    if (s.k === 'I3') i3Id = doc._id;
    console.log(`${s.k} ${s.title} (${days.length} days, ${s.visibility})`);
  }

  // I3c: U2's clone of I3, built the same way the app clones
  if (!(await itineraries.exists({ userId: ids.u2, originalItineraryId: i3Id }))) {
    const source: any = await itineraries.findById(i3Id).lean();
    await itineraries.create(buildItineraryClone(source, ids.u2));
  }
  console.log('I3c clone of I3 for U2');
}