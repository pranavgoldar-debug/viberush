'use client';

import { useState } from 'react';
import { BadgeCheck, ThumbsDown, ThumbsUp } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { isDemoMode } from '@/lib/demo';
import { Card } from '@/components/ui/card';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { formatRelative } from '@/lib/utils';

export interface VerificationItem {
  id: string;
  profile: { id?: string; display_name: string; username: string; avatar_url: string | null };
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
}

export function VerificationQueue({ initial }: { initial: VerificationItem[] }) {
  const [items, setItems] = useState(initial);

  async function decide(item: VerificationItem, status: 'approved' | 'rejected') {
    setItems((prev) => prev.filter((v) => v.id !== item.id));
    if (!isDemoMode()) {
      const supabase = createClient();
      await supabase
        .from('verification_requests')
        .update({ status, reviewed_at: new Date().toISOString() })
        .eq('id', item.id);
      if (status === 'approved' && item.profile.id) {
        await supabase.from('profiles').update({ is_verified: true }).eq('id', item.profile.id);
      }
    }
  }

  if (items.length === 0) {
    return (
      <EmptyState
        icon={BadgeCheck}
        title="No pending verifications"
        body="New selfie checks will show up here for review."
      />
    );
  }

  return (
    <div className="space-y-3">
      {items.map((v) => (
        <Card key={v.id} className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <Avatar src={v.profile.avatar_url ?? undefined} name={v.profile.display_name} size={44} />
            <div>
              <p className="text-sm font-semibold">{v.profile.display_name}</p>
              <p className="text-[13px] text-mute">@{v.profile.username} · {formatRelative(v.created_at)}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="glass" size="sm" onClick={() => decide(v, 'approved')}>
              <ThumbsUp size={14} /> Approve
            </Button>
            <Button variant="ghost" size="sm" onClick={() => decide(v, 'rejected')}>
              <ThumbsDown size={14} /> Reject
            </Button>
          </div>
        </Card>
      ))}
    </div>
  );
}
