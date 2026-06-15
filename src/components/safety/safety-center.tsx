'use client';

import { useState } from 'react';
import {
  ShieldCheck,
  BadgeCheck,
  PhoneCall,
  UserX,
  Flag,
  MapPin,
  Wine,
  Users,
  Camera,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { isDemoMode } from '@/lib/demo';
import { Button } from '@/components/ui/button';
import { Card, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar } from '@/components/ui/avatar';
import { Input, Textarea } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { REPORT_REASONS } from '@/lib/constants';

const GUIDELINES = [
  { icon: Users, title: 'Meet in groups first', body: 'First hangs should be at the venue, with the crew. Skip private pre-games with people you just matched.' },
  { icon: MapPin, title: 'Share your live location', body: 'Tell a friend where you are going and drop a pin. Your emergency contact below makes this one tap.' },
  { icon: Wine, title: 'Watch your drink', body: 'Never leave drinks unattended and never accept open drinks from strangers — even charming ones.' },
  { icon: ShieldCheck, title: 'Trust the gut, use the tools', body: 'If something feels off, unmatch, block, or report. Reports are reviewed by humans within 24 hours.' },
];

interface BlockedUser {
  id: string;
  display_name: string;
  avatar_url: string | null;
}

export function SafetyCenter({
  isVerified,
  initialEmergencyContact,
  initialBlocked,
}: {
  isVerified: boolean;
  initialEmergencyContact: { name?: string; phone?: string; relationship?: string } | null;
  initialBlocked: BlockedUser[];
}) {
  const demo = isDemoMode();

  // Emergency contact
  const [contact, setContact] = useState({
    name: initialEmergencyContact?.name ?? '',
    phone: initialEmergencyContact?.phone ?? '',
    relationship: initialEmergencyContact?.relationship ?? '',
  });
  const [contactSaved, setContactSaved] = useState(false);
  const [savingContact, setSavingContact] = useState(false);

  // Verification
  const [verifyOpen, setVerifyOpen] = useState(false);
  const [verifySubmitted, setVerifySubmitted] = useState(false);
  const [selfie, setSelfie] = useState<File | null>(null);
  const [verifying, setVerifying] = useState(false);

  // Blocked users
  const [blocked, setBlocked] = useState(initialBlocked);

  // Report modal
  const [reportOpen, setReportOpen] = useState(false);
  const [reportUser, setReportUser] = useState('');
  const [reportReason, setReportReason] = useState<string>(REPORT_REASONS[0].value);
  const [reportDetails, setReportDetails] = useState('');
  const [alsoBlock, setAlsoBlock] = useState(true);
  const [reportSent, setReportSent] = useState(false);
  const [reporting, setReporting] = useState(false);

  async function saveContact() {
    setSavingContact(true);
    if (!demo) {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase
          .from('profiles')
          .update({ emergency_contact: contact })
          .eq('id', user.id);
      }
    }
    setSavingContact(false);
    setContactSaved(true);
    setTimeout(() => setContactSaved(false), 2500);
  }

  async function submitVerification() {
    setVerifying(true);
    if (!demo && selfie) {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const path = `${user.id}/${Date.now()}-${selfie.name}`;
        const { data: uploaded } = await supabase.storage.from('verifications').upload(path, selfie);
        if (uploaded) {
          const { data: { publicUrl } } = supabase.storage.from('verifications').getPublicUrl(uploaded.path);
          await supabase.from('verification_requests').insert({ profile_id: user.id, selfie_url: publicUrl });
        }
      }
    }
    setVerifying(false);
    setVerifySubmitted(true);
  }

  async function unblock(id: string) {
    setBlocked((prev) => prev.filter((b) => b.id !== id));
    if (!demo) {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (user) await supabase.from('blocks').delete().eq('blocker_id', user.id).eq('blocked_id', id);
    }
  }

  async function submitReport() {
    setReporting(true);
    await fetch('/api/reports', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        reportedId: reportUser || 'unknown',
        reason: reportReason,
        details: reportDetails,
        alsoBlock,
      }),
    }).catch(() => undefined);
    setReporting(false);
    setReportSent(true);
  }

  return (
    <div className="space-y-6">
      {/* Verification */}
      <Card className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-400/15 text-emerald-300">
            <BadgeCheck size={22} />
          </span>
          <div>
            <CardTitle>Photo verification</CardTitle>
            <CardDescription>
              {isVerified
                ? 'Your profile is verified — the badge shows everywhere your face does.'
                : 'A 30-second selfie check earns you the verified badge and 2x more matches.'}
            </CardDescription>
          </div>
        </div>
        {isVerified ? (
          <Badge tone="success">Verified</Badge>
        ) : (
          <Button onClick={() => setVerifyOpen(true)}>Get verified</Button>
        )}
      </Card>

      {/* Emergency contact */}
      <Card>
        <div className="mb-4 flex items-center gap-3.5">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-volt/15 text-volt-glow">
            <PhoneCall size={22} />
          </span>
          <div>
            <CardTitle>Emergency contact</CardTitle>
            <CardDescription>We surface this person in one tap from any chat or event screen.</CardDescription>
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label className="label-dark">Name</label>
            <Input value={contact.name} onChange={(e) => setContact({ ...contact, name: e.target.value })} placeholder="Asha Rao" />
          </div>
          <div>
            <label className="label-dark">Phone</label>
            <Input value={contact.phone} onChange={(e) => setContact({ ...contact, phone: e.target.value })} placeholder="+1 (512) 555-0117" />
          </div>
          <div>
            <label className="label-dark">Relationship</label>
            <Input value={contact.relationship} onChange={(e) => setContact({ ...contact, relationship: e.target.value })} placeholder="Roommate" />
          </div>
        </div>
        <div className="mt-4 flex items-center gap-3">
          <Button onClick={saveContact} disabled={savingContact || !contact.name || !contact.phone}>
            {savingContact ? 'Saving…' : 'Save contact'}
          </Button>
          {contactSaved && <span className="text-sm text-emerald-300">Saved ✓</span>}
        </div>
      </Card>

      {/* Community guidelines */}
      <div>
        <h2 className="mb-3 font-display text-lg font-semibold">Night-out ground rules</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {GUIDELINES.map((g) => (
            <Card key={g.title} className="flex items-start gap-3.5">
              <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-neon/15 text-neon-glow">
                <g.icon size={18} />
              </span>
              <div>
                <p className="text-sm font-semibold">{g.title}</p>
                <p className="mt-1 text-[13px] leading-relaxed text-mute">{g.body}</p>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Blocked users */}
      <Card>
        <div className="mb-4 flex items-center gap-3.5">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-400/15 text-rose-300">
            <UserX size={22} />
          </span>
          <div>
            <CardTitle>Blocked people</CardTitle>
            <CardDescription>Blocked profiles can never see you, message you, or appear in your deck.</CardDescription>
          </div>
        </div>
        {blocked.length === 0 ? (
          <p className="text-sm text-mute">No one blocked. Long may it last.</p>
        ) : (
          <ul className="divide-y divide-line">
            {blocked.map((b) => (
              <li key={b.id} className="flex items-center justify-between gap-3 py-3">
                <div className="flex items-center gap-3">
                  <Avatar src={b.avatar_url ?? undefined} name={b.display_name} size={36} />
                  <span className="text-sm font-medium">{b.display_name}</span>
                </div>
                <Button variant="ghost" size="sm" onClick={() => unblock(b.id)}>Unblock</Button>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {/* Report */}
      <Card className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-400/15 text-amber-300">
            <Flag size={22} />
          </span>
          <div>
            <CardTitle>Report a problem</CardTitle>
            <CardDescription>Flag a profile or in-person behavior. Reviewed by our trust team within 24 hours.</CardDescription>
          </div>
        </div>
        <Button variant="outline" onClick={() => { setReportSent(false); setReportOpen(true); }}>
          File a report
        </Button>
      </Card>

      {/* Verification modal */}
      <Modal open={verifyOpen} onClose={() => setVerifyOpen(false)} title="Verify your profile">
        {verifySubmitted ? (
          <div className="py-4 text-center">
            <BadgeCheck size={40} className="mx-auto text-emerald-300" />
            <p className="mt-3 font-semibold">Selfie submitted</p>
            <p className="mt-1 text-sm text-mute">Our team reviews verifications within a few hours. Your badge appears automatically once approved.</p>
            <Button className="mt-5" onClick={() => setVerifyOpen(false)}>Done</Button>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-sm text-mute">
              Copy the pose below in a quick selfie. We match it against your profile photos, then delete the selfie.
            </p>
            <div className="glass flex items-center justify-center rounded-2xl py-8 text-5xl">🤘</div>
            <label className="glass-hover flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-line py-5 text-sm text-mute">
              <Camera size={17} />
              {selfie ? selfie.name : 'Take or upload your selfie'}
              <input type="file" accept="image/*" capture="user" className="hidden" onChange={(e) => setSelfie(e.target.files?.[0] ?? null)} />
            </label>
            <Button className="w-full" disabled={(!selfie && !demo) || verifying} onClick={submitVerification}>
              {verifying ? 'Submitting…' : 'Submit for review'}
            </Button>
          </div>
        )}
      </Modal>

      {/* Report modal */}
      <Modal open={reportOpen} onClose={() => setReportOpen(false)} title="Report a person">
        {reportSent ? (
          <div className="py-4 text-center">
            <ShieldCheck size={40} className="mx-auto text-emerald-300" />
            <p className="mt-3 font-semibold">Report received</p>
            <p className="mt-1 text-sm text-mute">Thank you for keeping the community safe. We will follow up by email if we need anything else.</p>
            <Button className="mt-5" onClick={() => setReportOpen(false)}>Close</Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <label className="label-dark">Who are you reporting?</label>
              <Input value={reportUser} onChange={(e) => setReportUser(e.target.value)} placeholder="Username or profile link" />
            </div>
            <div>
              <label className="label-dark">Reason</label>
              <div className="mt-1.5 flex flex-wrap gap-2">
                {REPORT_REASONS.map((r) => (
                  <button
                    key={r.value}
                    type="button"
                    onClick={() => setReportReason(r.value)}
                    className={reportReason === r.value ? 'chip chip-active' : 'chip'}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="label-dark">What happened?</label>
              <Textarea rows={4} value={reportDetails} onChange={(e) => setReportDetails(e.target.value)} placeholder="Share as much detail as you can — screenshots can be emailed after filing." />
            </div>
            <label className="flex items-center gap-2.5 text-sm text-mute">
              <input type="checkbox" checked={alsoBlock} onChange={(e) => setAlsoBlock(e.target.checked)} className="h-4 w-4 accent-[#A855F7]" />
              Also block this person
            </label>
            <Button className="w-full" disabled={reporting || !reportUser} onClick={submitReport}>
              {reporting ? 'Sending…' : 'Submit report'}
            </Button>
          </div>
        )}
      </Modal>
    </div>
  );
}
