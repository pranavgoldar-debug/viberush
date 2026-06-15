import { NextResponse } from 'next/server';
import { z } from 'zod';
import { isDemoMode } from '@/lib/demo';
import { requireUser, badRequest, serverError } from '@/lib/api';

const eventSchema = z.object({
  title: z.string().min(3).max(120),
  description: z.string().max(2000).optional(),
  venueName: z.string().min(2).max(120),
  address: z.string().max(240).optional(),
  city: z.string().min(2).max(80),
  startsAt: z.string().min(1),
  capacity: z.coerce.number().int().positive().max(10000).optional(),
  coverCharge: z.coerce.number().nonnegative().max(100000).optional(),
  dressCode: z.string().max(120).optional(),
  isPublic: z.boolean().default(true),
  musicGenres: z.array(z.string()).max(10).default([]),
  groupId: z.string().optional(),
});

export async function POST(req: Request) {
  const parsed = eventSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return badRequest(parsed.error.issues[0]?.message ?? 'Invalid event payload');
  const e = parsed.data;

  if (isDemoMode()) {
    return NextResponse.json({ ok: true, eventId: `demo-${Date.now()}` });
  }

  const { supabase, user, error } = await requireUser();
  if (error) return error;

  const { data: event, error: insertError } = await supabase
    .from('events')
    .insert({
      host_id: user.id,
      group_id: e.groupId ?? null,
      title: e.title,
      description: e.description ?? null,
      venue_name: e.venueName,
      address: e.address ?? null,
      city: e.city,
      starts_at: new Date(e.startsAt).toISOString(),
      capacity: e.capacity ?? null,
      cover_charge: e.coverCharge ?? null,
      dress_code: e.dressCode ?? null,
      is_public: e.isPublic,
      music_genres: e.musicGenres,
    })
    .select('id')
    .single();
  if (insertError) return serverError(insertError.message);

  // The host is automatically going.
  await supabase.from('event_rsvps').upsert(
    { event_id: event.id, profile_id: user.id, status: 'going' },
    { onConflict: 'event_id,profile_id' },
  );

  return NextResponse.json({ ok: true, eventId: event.id });
}
