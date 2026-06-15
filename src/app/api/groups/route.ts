import { NextResponse } from 'next/server';
import { z } from 'zod';
import { isDemoMode } from '@/lib/demo';
import { requireUser, badRequest, serverError } from '@/lib/api';

const createSchema = z.object({
  name: z.string().min(3).max(60),
  description: z.string().max(1000).optional(),
  city: z.string().min(2).max(80),
  privacy: z.enum(['public', 'private']).default('public'),
  vibeTags: z.array(z.string()).max(8).default([]),
});

const slugify = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 48);

export async function POST(req: Request) {
  const parsed = createSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return badRequest(parsed.error.issues[0]?.message ?? 'Invalid group payload');
  const g = parsed.data;

  if (isDemoMode()) {
    return NextResponse.json({ ok: true, groupId: `demo-${Date.now()}` });
  }

  const { supabase, user, error } = await requireUser();
  if (error) return error;

  const { data: group, error: insertError } = await supabase
    .from('groups')
    .insert({
      owner_id: user.id,
      name: g.name,
      slug: `${slugify(g.name)}-${Math.random().toString(36).slice(2, 7)}`,
      description: g.description ?? null,
      city: g.city,
      privacy: g.privacy,
      vibe_tags: g.vibeTags,
    })
    .select('id')
    .single();
  if (insertError) return serverError(insertError.message);

  // Owner joins as 'owner'; a trigger syncs the group conversation membership.
  await supabase.from('group_members').upsert(
    { group_id: group.id, profile_id: user.id, role: 'owner' },
    { onConflict: 'group_id,profile_id' },
  );

  return NextResponse.json({ ok: true, groupId: group.id });
}

const joinSchema = z.object({
  groupId: z.string().min(1),
  action: z.enum(['join', 'leave']),
  message: z.string().max(300).optional(),
});

export async function PATCH(req: Request) {
  const parsed = joinSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return badRequest('Invalid join payload');
  const { groupId, action, message } = parsed.data;

  if (isDemoMode()) {
    return NextResponse.json({ ok: true, status: action === 'join' ? 'joined' : 'left' });
  }

  const { supabase, user, error } = await requireUser();
  if (error) return error;

  if (action === 'leave') {
    const { error: leaveError } = await supabase
      .from('group_members')
      .delete()
      .eq('group_id', groupId)
      .eq('profile_id', user.id);
    if (leaveError) return serverError(leaveError.message);
    return NextResponse.json({ ok: true, status: 'left' });
  }

  const { data: group } = await supabase
    .from('groups')
    .select('privacy')
    .eq('id', groupId)
    .single();
  if (!group) return badRequest('Group not found');

  if (group.privacy === 'private') {
    const { error: reqError } = await supabase.from('group_join_requests').upsert(
      { group_id: groupId, profile_id: user.id, message: message ?? null, status: 'pending' },
      { onConflict: 'group_id,profile_id' },
    );
    if (reqError) return serverError(reqError.message);
    return NextResponse.json({ ok: true, status: 'requested' });
  }

  const { error: joinError } = await supabase.from('group_members').upsert(
    { group_id: groupId, profile_id: user.id, role: 'member' },
    { onConflict: 'group_id,profile_id' },
  );
  if (joinError) return serverError(joinError.message);
  return NextResponse.json({ ok: true, status: 'joined' });
}
