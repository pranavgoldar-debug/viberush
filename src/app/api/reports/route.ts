import { NextResponse } from 'next/server';
import { z } from 'zod';
import { isDemoMode } from '@/lib/demo';
import { requireUser, badRequest, serverError } from '@/lib/api';

const reportSchema = z.object({
  reportedId: z.string().min(1),
  reason: z.enum([
    'fake_profile',
    'harassment',
    'inappropriate_content',
    'underage',
    'safety_concern',
    'spam',
    'other',
  ]),
  details: z.string().max(2000).optional(),
  alsoBlock: z.boolean().default(false),
});

export async function POST(req: Request) {
  const parsed = reportSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return badRequest('Invalid report payload');
  const { reportedId, reason, details, alsoBlock } = parsed.data;

  if (isDemoMode()) {
    return NextResponse.json({ ok: true });
  }

  const { supabase, user, error } = await requireUser();
  if (error) return error;

  const { error: insertError } = await supabase.from('reports').insert({
    reporter_id: user.id,
    reported_id: reportedId,
    reason,
    details: details ?? null,
  });
  if (insertError) return serverError(insertError.message);

  if (alsoBlock) {
    await supabase.from('blocks').upsert(
      { blocker_id: user.id, blocked_id: reportedId },
      { onConflict: 'blocker_id,blocked_id' },
    );
  }

  return NextResponse.json({ ok: true });
}
