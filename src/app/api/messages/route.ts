import { NextResponse } from 'next/server';
import { z } from 'zod';
import { isDemoMode } from '@/lib/demo';
import { requireUser, badRequest, serverError } from '@/lib/api';

const messageSchema = z
  .object({
    conversationId: z.string().min(1),
    body: z.string().max(4000).optional(),
    kind: z.enum(['text', 'image']).default('text'),
    mediaUrl: z.string().url().optional(),
  })
  .refine((m) => (m.kind === 'text' ? Boolean(m.body?.trim()) : Boolean(m.mediaUrl)), {
    message: 'Text messages need a body; image messages need a mediaUrl',
  });

export async function POST(req: Request) {
  const parsed = messageSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return badRequest('Invalid message payload');
  const { conversationId, body, kind, mediaUrl } = parsed.data;

  if (isDemoMode()) {
    return NextResponse.json({
      ok: true,
      message: {
        id: `demo-${Date.now()}`,
        conversation_id: conversationId,
        sender_id: 'me',
        kind,
        body: body ?? null,
        media_url: mediaUrl ?? null,
        created_at: new Date().toISOString(),
      },
    });
  }

  const { supabase, user, error } = await requireUser();
  if (error) return error;

  const { data: message, error: insertError } = await supabase
    .from('messages')
    .insert({
      conversation_id: conversationId,
      sender_id: user.id,
      kind,
      body: body ?? null,
      media_url: mediaUrl ?? null,
    })
    .select('*')
    .single();
  if (insertError) return serverError(insertError.message);

  return NextResponse.json({ ok: true, message });
}
