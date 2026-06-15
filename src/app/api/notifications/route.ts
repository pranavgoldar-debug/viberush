import { NextResponse } from 'next/server';
import { z } from 'zod';
import { isDemoMode } from '@/lib/demo';
import { requireUser, badRequest, serverError } from '@/lib/api';

const patchSchema = z.object({
  notificationId: z.string().optional(),
  markAllRead: z.boolean().default(false),
});

export async function PATCH(req: Request) {
  const parsed = patchSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return badRequest('Invalid payload');
  const { notificationId, markAllRead } = parsed.data;
  if (!notificationId && !markAllRead) return badRequest('Nothing to update');

  if (isDemoMode()) return NextResponse.json({ ok: true });

  const { supabase, user, error } = await requireUser();
  if (error) return error;

  let query = supabase
    .from('notifications')
    .update({ read_at: new Date().toISOString() })
    .eq('profile_id', user.id)
    .is('read_at', null);
  if (!markAllRead && notificationId) query = query.eq('id', notificationId);

  const { error: updateError } = await query;
  if (updateError) return serverError(updateError.message);

  return NextResponse.json({ ok: true });
}
