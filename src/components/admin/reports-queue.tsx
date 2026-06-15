'use client';

import { useState } from 'react';
import { Flag, CheckCircle2, XCircle, Gavel } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { isDemoMode } from '@/lib/demo';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { formatRelative } from '@/lib/utils';
import { REPORT_REASONS } from '@/lib/constants';

export interface AdminReport {
  id: string;
  reporter: string;
  reported: string;
  reason: string;
  details: string | null;
  status: 'open' | 'under_review' | 'resolved' | 'dismissed';
  created_at: string;
}

const reasonLabel = (value: string) =>
  REPORT_REASONS.find((r) => r.value === value)?.label ?? value;

export function ReportsQueue({ initial }: { initial: AdminReport[] }) {
  const [reports, setReports] = useState(initial);

  async function setStatus(id: string, status: AdminReport['status']) {
    setReports((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
    if (!isDemoMode()) {
      const supabase = createClient();
      await supabase.from('reports').update({ status }).eq('id', id);
    }
  }

  if (reports.length === 0) {
    return <EmptyState icon={Flag} title="Queue is clear" body="No reports to review. The community is behaving." />;
  }

  return (
    <div className="space-y-3">
      {reports.map((r) => (
        <Card key={r.id}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm">
                <span className="text-mute">{r.reporter}</span> reported{' '}
                <span className="font-semibold">@{r.reported}</span>
              </p>
              <div className="mt-1.5 flex flex-wrap items-center gap-2">
                <Badge tone="neon">{reasonLabel(r.reason)}</Badge>
                <Badge tone={r.status === 'open' ? 'danger' : r.status === 'under_review' ? 'volt' : r.status === 'resolved' ? 'success' : 'neutral'}>
                  {r.status.replace('_', ' ')}
                </Badge>
                <span className="text-[11px] text-mute">{formatRelative(r.created_at)}</span>
              </div>
              {r.details && <p className="mt-2.5 text-[13px] leading-relaxed text-mute">{r.details}</p>}
            </div>
            {(r.status === 'open' || r.status === 'under_review') && (
              <div className="flex shrink-0 flex-wrap gap-2">
                {r.status === 'open' && (
                  <Button variant="outline" size="sm" onClick={() => setStatus(r.id, 'under_review')}>
                    <Gavel size={14} /> Review
                  </Button>
                )}
                <Button variant="glass" size="sm" onClick={() => setStatus(r.id, 'resolved')}>
                  <CheckCircle2 size={14} /> Resolve
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setStatus(r.id, 'dismissed')}>
                  <XCircle size={14} /> Dismiss
                </Button>
              </div>
            )}
          </div>
        </Card>
      ))}
    </div>
  );
}
