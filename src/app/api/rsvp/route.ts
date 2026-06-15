import { NextResponse } from 'next/server';
import { z } from 'zod';
import { isDemoMode } from '@/lib/demo';
import { requireUser, badRequest, serverError } from '@/lib/api';

const rsvpSchema = z.object({
  eventId: z.string().min(1),
  status: z.enum(['going', 'interested', 'declined']),
  plusOnes: z.coerce.number().int().min(0).max(5).default(0),
});

export async function POST(req: Request) {
  const parsed = rsvpSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return badRequest('Invalid RSVP payload');
  const { eventId, status, plusOnes } = parsed.data;

  if (isDemoMode()) {
    return NextResponse.json({ ok: true, eventId, status });
  }

  const { supabase, user, error } = await requireUser();
  if (error) return error;

  const { error: upsertError } = await supabase.from('event_rsvps').upsert(
    { event_id: eventId, profile_id: user.id, status, plus_ones: plusOnes },
    { onConflict: 'event_id,profile_id' },
  );
  if (upsertError) return serverError(upsertError.message);

  return NextResponse.json({ ok: true, eventId, status });
}
