'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, Check, CheckCheck, ImagePlus, SendHorizonal, Flag } from 'lucide-react';
import { Avatar } from '@/components/ui/avatar';
import { cn, formatRelative } from '@/lib/utils';
import { createClient } from '@/lib/supabase/client';
import { isDemoMode } from '@/lib/demo';
import type { Message } from '@/lib/types';

const DEMO_REPLIES = [
  'Say less. What time are we thinking? 🕘',
  "Okay that's actually perfect, I'm in.",
  'Bringing two friends — they pass the vibe check, promise.',
];

export function ChatThread({
  conversationId,
  title,
  avatarUrl,
  isGroup,
  meId,
  initialMessages,
}: {
  conversationId: string;
  title: string;
  avatarUrl: string | null;
  isGroup: boolean;
  meId: string;
  initialMessages: Message[];
}) {
  const [messages, setMessages] = useState(initialMessages);
  const [draft, setDraft] = useState('');
  const [peerTyping, setPeerTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const demoReplyIndex = useRef(0);

  // Scroll to the newest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, peerTyping]);

  // ── Supabase Realtime: new messages + typing broadcast ──
  useEffect(() => {
    if (isDemoMode()) return;

    const supabase = createClient();
    const channel = supabase
      .channel(`conversation:${conversationId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages', filter: `conversation_id=eq.${conversationId}` },
        (payload) => {
          const msg = payload.new as Message;
          setMessages((prev) => (prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]));
        },
      )
      .on('broadcast', { event: 'typing' }, ({ payload }) => {
        if (payload.sender !== meId) {
          setPeerTyping(true);
          setTimeout(() => setPeerTyping(false), 2500);
        }
      })
      .subscribe();

    // Mark as read on open (powers the sender's read receipts)
    supabase
      .from('conversation_participants')
      .update({ last_read_at: new Date().toISOString() })
      .eq('conversation_id', conversationId)
      .eq('profile_id', meId)
      .then();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [conversationId, meId]);

  function broadcastTyping() {
    if (isDemoMode()) return;
    createClient()
      .channel(`conversation:${conversationId}`)
      .send({ type: 'broadcast', event: 'typing', payload: { sender: meId } });
  }

  async function send(e?: React.FormEvent) {
    e?.preventDefault();
    const body = draft.trim();
    if (!body) return;
    setDraft('');

    const optimistic: Message = {
      id: `tmp-${Date.now()}`,
      conversation_id: conversationId,
      sender_id: meId,
      kind: 'text',
      body,
      media_url: null,
      created_at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, optimistic]);

    if (isDemoMode()) {
      // Fake the other side so the demo feels alive.
      setTimeout(() => setPeerTyping(true), 900);
      setTimeout(() => {
        setPeerTyping(false);
        setMessages((prev) => [
          ...prev,
          {
            id: `demo-${Date.now()}`,
            conversation_id: conversationId,
            sender_id: 'peer',
            kind: 'text',
            body: DEMO_REPLIES[demoReplyIndex.current++ % DEMO_REPLIES.length],
            media_url: null,
            created_at: new Date().toISOString(),
          },
        ]);
      }, 2600);
      return;
    }

    await fetch('/api/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ conversationId, body }),
    });
  }

  async function attachMedia(file: File) {
    if (isDemoMode()) {
      const url = URL.createObjectURL(file);
      setMessages((prev) => [
        ...prev,
        {
          id: `tmp-${Date.now()}`, conversation_id: conversationId, sender_id: meId,
          kind: 'image', body: null, media_url: url, created_at: new Date().toISOString(),
        },
      ]);
      return;
    }
    const supabase = createClient();
    const path = `${conversationId}/${Date.now()}-${file.name}`;
    const { error } = await supabase.storage.from('chat-media').upload(path, file);
    if (error) return;
    const { data } = supabase.storage.from('chat-media').getPublicUrl(path);
    await fetch('/api/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ conversationId, kind: 'image', mediaUrl: data.publicUrl }),
    });
  }

  return (
    <div className="mx-auto flex h-[calc(100dvh-8.5rem)] max-w-2xl flex-col px-4 lg:h-[calc(100dvh-2.5rem)]">
      {/* Thread header */}
      <header className="glass sticky top-0 z-10 mt-4 flex items-center gap-3 rounded-2xl p-3">
        <Link href="/chat" className="focus-neon rounded-full p-1.5 text-mute hover:text-ink" aria-label="Back to messages">
          <ArrowLeft size={18} />
        </Link>
        <Avatar src={avatarUrl} name={title} size={36} />
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-sm font-semibold">{title}</h1>
          <p className="text-[11px] text-mute">{isGroup ? 'Group chat' : peerTyping ? 'typing…' : 'Active now'}</p>
        </div>
        <Link href="/safety" className="focus-neon rounded-full p-2 text-mute hover:text-red-300" aria-label="Report or block" title="Report or block">
          <Flag size={16} />
        </Link>
      </header>

      {/* Messages */}
      <div className="flex-1 space-y-3 overflow-y-auto py-5" role="log" aria-live="polite">
        {messages.map((m, i) => {
          const mine = m.sender_id === meId || m.sender_id === 'me';
          const isLastMine = mine && i === messages.length - 1;
          return (
            <motion.div
              key={m.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className={cn('flex', mine ? 'justify-end' : 'justify-start')}
            >
              <div
                className={cn(
                  'max-w-[78%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed',
                  mine
                    ? 'rounded-br-md bg-rush-gradient text-white shadow-neon-sm'
                    : 'glass rounded-bl-md text-ink',
                )}
              >
                {m.media_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={m.media_url} alt="Shared media" className="max-h-64 rounded-xl object-cover" />
                ) : (
                  m.body
                )}
                <div className={cn('mt-1 flex items-center gap-1 text-[10px]', mine ? 'text-white/70 justify-end' : 'text-mute')}>
                  {formatRelative(m.created_at)}
                  {isLastMine && (peerTyping || messages.some((x) => x.sender_id !== meId && x.created_at > m.created_at)
                    ? <CheckCheck size={12} aria-label="Read" />
                    : <Check size={12} aria-label="Sent" />)}
                </div>
              </div>
            </motion.div>
          );
        })}

        <AnimatePresence>
          {peerTyping && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex justify-start"
            >
              <div className="glass flex items-center gap-1 rounded-2xl rounded-bl-md px-4 py-3" aria-label={`${title} is typing`}>
                {[0, 1, 2].map((d) => (
                  <motion.span
                    key={d}
                    className="h-1.5 w-1.5 rounded-full bg-neon-glow"
                    animate={{ y: [0, -4, 0] }}
                    transition={{ repeat: Infinity, duration: 0.9, delay: d * 0.15 }}
                  />
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div ref={bottomRef} />
      </div>

      {/* Composer */}
      <form onSubmit={send} className="glass-strong sticky bottom-20 mb-2 flex items-center gap-2 rounded-2xl p-2 lg:bottom-4">
        <label className="focus-neon cursor-pointer rounded-full p-2.5 text-mute transition-colors hover:text-neon-glow" aria-label="Attach a photo">
          <ImagePlus size={20} />
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(e) => e.target.files?.[0] && attachMedia(e.target.files[0])}
          />
        </label>
        <input
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value);
            broadcastTyping();
          }}
          placeholder={`Message ${title}…`}
          aria-label={`Message ${title}`}
          className="flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-mute/60"
        />
        <button
          type="submit"
          disabled={!draft.trim()}
          className="focus-neon flex h-10 w-10 items-center justify-center rounded-full bg-rush-gradient text-white shadow-neon-sm transition-all hover:scale-105 disabled:opacity-40"
          aria-label="Send message"
        >
          <SendHorizonal size={17} />
        </button>
      </form>
    </div>
  );
}
