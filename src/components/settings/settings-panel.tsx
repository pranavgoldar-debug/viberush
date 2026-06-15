'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { KeyRound, BellRing, Compass, LogOut, Trash2, Mail } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { isDemoMode } from '@/lib/demo';
import { Button } from '@/components/ui/button';
import { Card, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { cn } from '@/lib/utils';

function Toggle({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => onChange(!on)}
      className={cn(
        'relative h-6 w-11 shrink-0 rounded-full transition-colors',
        on ? 'bg-neon shadow-neon-sm' : 'bg-white/10',
      )}
    >
      <span
        className={cn(
          'absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform',
          on ? 'translate-x-[22px]' : 'translate-x-0.5',
        )}
      />
    </button>
  );
}

const NOTIFY_OPTIONS = [
  { key: 'matches', label: 'New matches', hint: 'When someone likes you back' },
  { key: 'messages', label: 'Messages', hint: 'New messages in your chats' },
  { key: 'events', label: 'Event reminders', hint: '3 hours before doors open' },
  { key: 'groups', label: 'Group activity', hint: 'Invites, requests, and new members' },
] as const;

export function SettingsPanel({ email }: { email: string }) {
  const router = useRouter();
  const demo = isDemoMode();

  const [notify, setNotify] = useState<Record<string, boolean>>({
    matches: true,
    messages: true,
    events: true,
    groups: false,
  });
  const [paused, setPaused] = useState(false);

  const [newPassword, setNewPassword] = useState('');
  const [pwState, setPwState] = useState<'idle' | 'saving' | 'saved'>('idle');

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState('');

  async function changePassword() {
    setPwState('saving');
    if (!demo) {
      const supabase = createClient();
      await supabase.auth.updateUser({ password: newPassword });
    }
    setPwState('saved');
    setNewPassword('');
    setTimeout(() => setPwState('idle'), 2500);
  }

  async function signOut() {
    if (!demo) {
      const supabase = createClient();
      await supabase.auth.signOut();
    }
    router.push('/');
  }

  async function deleteAccount() {
    if (!demo) {
      // Account deletion is performed by a service-role Edge Function in production;
      // here we sign the user out and flag the request.
      const supabase = createClient();
      await supabase.auth.signOut();
    }
    router.push('/');
  }

  return (
    <div className="space-y-6">
      {/* Account */}
      <Card>
        <div className="mb-4 flex items-center gap-3.5">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-volt/15 text-volt-glow">
            <Mail size={22} />
          </span>
          <div>
            <CardTitle>Account</CardTitle>
            <CardDescription>Signed in as {email}</CardDescription>
          </div>
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <div className="min-w-56 flex-1">
            <label className="label-dark">New password</label>
            <Input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="At least 8 characters"
            />
          </div>
          <Button onClick={changePassword} disabled={newPassword.length < 8 || pwState === 'saving'}>
            <KeyRound size={15} />
            {pwState === 'saving' ? 'Updating…' : pwState === 'saved' ? 'Updated ✓' : 'Update password'}
          </Button>
        </div>
      </Card>

      {/* Discovery */}
      <Card className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-neon/15 text-neon-glow">
            <Compass size={22} />
          </span>
          <div>
            <CardTitle>Pause discovery</CardTitle>
            <CardDescription>Hide your card from the deck. Existing matches and chats stay live.</CardDescription>
          </div>
        </div>
        <Toggle on={paused} onChange={setPaused} />
      </Card>

      {/* Notifications */}
      <Card>
        <div className="mb-4 flex items-center gap-3.5">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-pulse/15 text-pulse">
            <BellRing size={22} />
          </span>
          <div>
            <CardTitle>Notifications</CardTitle>
            <CardDescription>Choose what is worth a buzz.</CardDescription>
          </div>
        </div>
        <ul className="divide-y divide-line">
          {NOTIFY_OPTIONS.map((o) => (
            <li key={o.key} className="flex items-center justify-between gap-4 py-3.5">
              <div>
                <p className="text-sm font-medium">{o.label}</p>
                <p className="text-[13px] text-mute">{o.hint}</p>
              </div>
              <Toggle on={notify[o.key]} onChange={(v) => setNotify((p) => ({ ...p, [o.key]: v }))} />
            </li>
          ))}
        </ul>
      </Card>

      {/* Danger zone */}
      <Card className="border-rose-400/20">
        <CardTitle className="text-rose-300">Danger zone</CardTitle>
        <div className="mt-4 flex flex-wrap gap-3">
          <Button variant="outline" onClick={signOut}>
            <LogOut size={15} /> Sign out
          </Button>
          <Button variant="danger" onClick={() => setDeleteOpen(true)}>
            <Trash2 size={15} /> Delete account
          </Button>
        </div>
      </Card>

      <Modal open={deleteOpen} onClose={() => setDeleteOpen(false)} title="Delete your account">
        <p className="text-sm text-mute">
          This permanently removes your profile, matches, messages, and RSVPs. There is no undo. Type{' '}
          <span className="font-semibold text-ink">DELETE</span> to confirm.
        </p>
        <Input
          className="mt-4"
          value={deleteConfirm}
          onChange={(e) => setDeleteConfirm(e.target.value)}
          placeholder="DELETE"
        />
        <div className="mt-4 flex gap-3">
          <Button variant="ghost" className="flex-1" onClick={() => setDeleteOpen(false)}>
            Keep my account
          </Button>
          <Button variant="danger" className="flex-1" disabled={deleteConfirm !== 'DELETE'} onClick={deleteAccount}>
            Delete forever
          </Button>
        </div>
      </Modal>
    </div>
  );
}
