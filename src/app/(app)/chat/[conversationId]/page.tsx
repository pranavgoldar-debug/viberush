import { notFound } from 'next/navigation';
import { ChatThread } from '@/components/chat/chat-thread';
import { createClient } from '@/lib/supabase/server';
import { isDemoMode } from '@/lib/demo';
import { MOCK_CONVERSATIONS, MOCK_MESSAGES, MOCK_ME } from '@/lib/mock-data';
import type { Message } from '@/lib/types';

export default async function ConversationPage({
  params,
}: {
  params: Promise<{ conversationId: string }>;
}) {
  const { conversationId } = await params;

  if (isDemoMode()) {
    const conv = MOCK_CONVERSATIONS.find((c) => c.id === conversationId) ?? MOCK_CONVERSATIONS[0];
    const messages = MOCK_MESSAGES.filter((m) => m.conversation_id === conv.id);
    return (
      <ChatThread
        conversationId={conv.id}
        title={conv.title}
        avatarUrl={conv.avatar_url}
        isGroup={conv.is_group}
        meId={MOCK_ME.id}
        initialMessages={messages}
      />
    );
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) notFound();

  const { data: conv } = await supabase
    .from('conversations')
    .select('id, group_id, groups ( name, cover_url )')
    .eq('id', conversationId)
    .single();
  if (!conv) notFound();

  const { data: messages } = await supabase
    .from('messages')
    .select('*')
    .eq('conversation_id', conversationId)
    .is('deleted_at', null)
    .order('created_at', { ascending: true })
    .limit(100);

  const group = conv.groups as unknown as { name: string; cover_url: string | null } | null;

  return (
    <ChatThread
      conversationId={conv.id}
      title={group?.name ?? 'Match'}
      avatarUrl={group?.cover_url ?? null}
      isGroup={!!conv.group_id}
      meId={user.id}
      initialMessages={(messages ?? []) as Message[]}
    />
  );
}
