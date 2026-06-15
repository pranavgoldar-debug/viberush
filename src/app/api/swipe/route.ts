import { NextResponse } from 'next/server';
import { z } from 'zod';
import { isDemoMode } from '@/lib/demo';
import { requireUser, badRequest, serverError } from '@/lib/api';

const swipeSchema = z.object({
  swipeeId: z.string().min(1),
  action: z.enum(['like', 'pass', 'super_like']),
});

// In demo mode, every third like sparks a match so the celebration UI is easy to see.
let demoLikeCount = 0;

export async function POST(req: Request) {
  const parsed = swipeSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return badRequest('Invalid swipe payload');
  const { swipeeId, action } = parsed.data;

  if (isDemoMode()) {
    const isLike = action !== 'pass';
    if (isLike) demoLikeCount += 1;
    const matched = isLike && demoLikeCount % 3 === 0;
    return NextResponse.json({ ok: true, matched });
  }

  const { supabase, user, error } = await requireUser();
  if (error) return error;

  // The handle_swipe trigger creates the match + conversation on mutual likes.
  const { error: insertError } = await supabase
    .from('swipes')
    .upsert(
      { swiper_id: user.id, swipee_id: swipeeId, action },
      { onConflict: 'swiper_id,swipee_id' },
    );
  if (insertError) return serverError(insertError.message);

  if (action === 'pass') return NextResponse.json({ ok: true, matched: false });

  // Check whether the trigger just created a match for this pair.
  const [a, b] = user.id < swipeeId ? [user.id, swipeeId] : [swipeeId, user.id];
  const { data: match } = await supabase
    .from('matches')
    .select('id, conversations(id)')
    .eq('user_a', a)
    .eq('user_b', b)
    .maybeSingle();

  return NextResponse.json({ ok: true, matched: Boolean(match), matchId: match?.id ?? null });
}
