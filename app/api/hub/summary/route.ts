import { NextResponse } from 'next/server';
import { and, desc, eq, inArray, isNull } from 'drizzle-orm';
import type { HubSummary } from '@actfan/shared/contracts';
import { auth0 } from '@/app/lib/auth0';
import { db } from '@/app/lib/db';
import { bingoEvents, entryCards, entryCardSquares, participants, seasons } from '@/app/lib/db/schema';

export const dynamic = 'force-dynamic';

/**
 * The logged-in user's F1 entries for the actfansports "My games" dashboard: each entry's season
 * bingo card, as "N of M squares marked" (a square counts once it's free or its event happened —
 * same rule as the card page).
 */
export async function GET() {
  const session = await auth0.getSession();
  if (!session?.user) return NextResponse.json({ error: 'Not logged in' }, { status: 401 });

  const mine = await db.select().from(participants).where(eq(participants.auth0Id, session.user.sub));
  const [season] = await db.select().from(seasons).where(eq(seasons.isActive, true)).orderBy(desc(seasons.id)).limit(1);

  const entries = await Promise.all(
    mine.map(async (p) => {
      const href = `/participants/${p.id}`;
      if (!season) return { name: p.name, headline: 'No active season', href };
      const [card] = await db
        .select({ id: entryCards.id })
        .from(entryCards)
        .where(and(eq(entryCards.participantId, p.id), eq(entryCards.seasonId, season.id), isNull(entryCards.raceId)))
        .limit(1);
      if (!card) return { name: p.name, headline: 'No card yet', href };

      const squares = await db
        .select({ isFree: entryCardSquares.isFreeSpace, eventId: entryCardSquares.bingoEventId })
        .from(entryCardSquares)
        .where(eq(entryCardSquares.entryCardId, card.id));
      const eventIds = squares.flatMap((s) => (s.eventId ? [s.eventId] : []));
      const achieved = new Set(
        eventIds.length
          ? (await db.select({ id: bingoEvents.id }).from(bingoEvents)
              .where(and(inArray(bingoEvents.id, eventIds), eq(bingoEvents.isAchieved, true)))).map((e) => e.id)
          : [],
      );
      const marked = squares.filter((s) => s.isFree || !s.eventId || achieved.has(s.eventId)).length;
      return { name: p.name, headline: `${marked} of ${squares.length} squares marked`, href };
    }),
  );

  const summary: HubSummary = { game: 'f1', entries };
  return NextResponse.json(summary);
}
