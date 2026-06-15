import { NextResponse } from 'next/server';
import { z } from 'zod';
import { isDemoMode } from '@/lib/demo';
import { requireUser, badRequest, serverError } from '@/lib/api';

const patchSchema = z.object({
  matchId: z.string().min(1),
  action: z.enum(['unmatch']),
});

export async function PATCH(req: Request) {
  const parsed = patchSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return badRequest('Invalid payload');
  const { matchId } = parsed.data;

  if (isDemoMode()) return NextResponse.json({ ok: true });

  const { supabase, user, error } = await requireUser();
  if (error) return error;

  const { error: updateError } = await supabase
    .from('matches')
    .update({ status: 'unmatched' })
    .eq('id', matchId)
    .or(`user_a.eq.${user.id},user_b.eq.${user.id}`);
  if (updateError) return serverError(updateError.message);

  return NextResponse.json({ ok: true });
}
