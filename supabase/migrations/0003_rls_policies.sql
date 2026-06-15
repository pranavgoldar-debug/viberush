-- ============================================================
-- VibeRush · 0003_rls_policies.sql — Row Level Security
-- ============================================================

alter table public.profiles                  enable row level security;
alter table public.discovery_preferences     enable row level security;
alter table public.swipes                    enable row level security;
alter table public.matches                   enable row level security;
alter table public.friendships               enable row level security;
alter table public.groups                    enable row level security;
alter table public.group_members             enable row level security;
alter table public.group_join_requests       enable row level security;
alter table public.events                    enable row level security;
alter table public.event_rsvps               enable row level security;
alter table public.conversations             enable row level security;
alter table public.conversation_participants enable row level security;
alter table public.messages                  enable row level security;
alter table public.blocks                    enable row level security;
alter table public.reports                   enable row level security;
alter table public.verification_requests     enable row level security;
alter table public.notifications             enable row level security;

-- Helpers
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as
$$ select coalesce((select is_admin from public.profiles where id = auth.uid()), false) $$;

create or replace function public.is_conversation_member(p_conv uuid)
returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from public.conversation_participants
                  where conversation_id = p_conv and profile_id = auth.uid()) $$;

create or replace function public.is_group_member(p_group uuid)
returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from public.group_members
                  where group_id = p_group and profile_id = auth.uid()) $$;

create or replace function public.is_blocked_pair(a uuid, b uuid)
returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from public.blocks
                  where (blocker_id = a and blocked_id = b)
                     or (blocker_id = b and blocked_id = a)) $$;

-- ---------- profiles ----------
create policy "profiles: read visible"
  on public.profiles for select using (
    not is_banned and not public.is_blocked_pair(auth.uid(), id)
    or id = auth.uid() or public.is_admin()
  );
create policy "profiles: update own"
  on public.profiles for update using (id = auth.uid())
  with check (id = auth.uid() and is_admin = (select is_admin from public.profiles where id = auth.uid()));
create policy "profiles: admin update"
  on public.profiles for update using (public.is_admin());

-- ---------- discovery_preferences ----------
create policy "prefs: own" on public.discovery_preferences
  for all using (profile_id = auth.uid()) with check (profile_id = auth.uid());

-- ---------- swipes ----------
create policy "swipes: insert own" on public.swipes
  for insert with check (swiper_id = auth.uid() and not public.is_blocked_pair(auth.uid(), swipee_id));
create policy "swipes: read own" on public.swipes
  for select using (swiper_id = auth.uid());

-- ---------- matches ----------
create policy "matches: read own" on public.matches
  for select using (auth.uid() in (user_a, user_b));
create policy "matches: unmatch" on public.matches
  for update using (auth.uid() in (user_a, user_b))
  with check (status in ('unmatched', 'blocked'));

-- ---------- friendships ----------
create policy "friendships: involved read" on public.friendships
  for select using (auth.uid() in (requester_id, addressee_id));
create policy "friendships: request" on public.friendships
  for insert with check (requester_id = auth.uid() and not public.is_blocked_pair(auth.uid(), addressee_id));
create policy "friendships: respond" on public.friendships
  for update using (addressee_id = auth.uid());

-- ---------- groups ----------
create policy "groups: public or member read" on public.groups
  for select using (privacy = 'public' or public.is_group_member(id) or public.is_admin());
create policy "groups: create" on public.groups
  for insert with check (owner_id = auth.uid());
create policy "groups: owner manage" on public.groups
  for update using (owner_id = auth.uid());
create policy "groups: owner delete" on public.groups
  for delete using (owner_id = auth.uid() or public.is_admin());

-- ---------- group_members ----------
create policy "members: visible to group" on public.group_members
  for select using (
    public.is_group_member(group_id)
    or exists (select 1 from public.groups g where g.id = group_id and g.privacy = 'public')
  );
create policy "members: join public group" on public.group_members
  for insert with check (
    profile_id = auth.uid()
    and exists (select 1 from public.groups g where g.id = group_id and g.privacy = 'public')
  );
create policy "members: leave" on public.group_members
  for delete using (
    profile_id = auth.uid()
    or exists (select 1 from public.group_members gm
               where gm.group_id = group_members.group_id
                 and gm.profile_id = auth.uid() and gm.role in ('owner', 'admin'))
  );

-- ---------- group_join_requests ----------
create policy "join requests: requester or staff" on public.group_join_requests
  for select using (
    profile_id = auth.uid()
    or exists (select 1 from public.group_members gm
               where gm.group_id = group_join_requests.group_id
                 and gm.profile_id = auth.uid() and gm.role in ('owner', 'admin'))
  );
create policy "join requests: create own" on public.group_join_requests
  for insert with check (profile_id = auth.uid());
create policy "join requests: staff respond" on public.group_join_requests
  for update using (
    exists (select 1 from public.group_members gm
            where gm.group_id = group_join_requests.group_id
              and gm.profile_id = auth.uid() and gm.role in ('owner', 'admin'))
  );

-- ---------- events ----------
create policy "events: public or involved read" on public.events
  for select using (
    is_public
    or host_id = auth.uid()
    or (group_id is not null and public.is_group_member(group_id))
    or exists (select 1 from public.event_rsvps r where r.event_id = id and r.profile_id = auth.uid())
  );
create policy "events: create" on public.events
  for insert with check (host_id = auth.uid());
create policy "events: host manage" on public.events
  for update using (host_id = auth.uid());
create policy "events: host delete" on public.events
  for delete using (host_id = auth.uid() or public.is_admin());

-- ---------- event_rsvps ----------
create policy "rsvps: visible with event" on public.event_rsvps
  for select using (
    exists (select 1 from public.events e where e.id = event_id)  -- event RLS gates visibility
  );
create policy "rsvps: own" on public.event_rsvps
  for all using (profile_id = auth.uid()) with check (profile_id = auth.uid());

-- ---------- conversations / participants / messages ----------
create policy "conversations: members read" on public.conversations
  for select using (public.is_conversation_member(id));

create policy "participants: members read" on public.conversation_participants
  for select using (public.is_conversation_member(conversation_id));
create policy "participants: update own row" on public.conversation_participants
  for update using (profile_id = auth.uid());   -- read receipts + typing flag

create policy "messages: members read" on public.messages
  for select using (public.is_conversation_member(conversation_id));
create policy "messages: members send" on public.messages
  for insert with check (sender_id = auth.uid() and public.is_conversation_member(conversation_id));
create policy "messages: sender edit" on public.messages
  for update using (sender_id = auth.uid());

-- ---------- blocks ----------
create policy "blocks: own" on public.blocks
  for all using (blocker_id = auth.uid()) with check (blocker_id = auth.uid());

-- ---------- reports ----------
create policy "reports: create own" on public.reports
  for insert with check (reporter_id = auth.uid());
create policy "reports: reporter read" on public.reports
  for select using (reporter_id = auth.uid() or public.is_admin());
create policy "reports: admin manage" on public.reports
  for update using (public.is_admin());

-- ---------- verification_requests ----------
create policy "verification: own or admin read" on public.verification_requests
  for select using (profile_id = auth.uid() or public.is_admin());
create policy "verification: submit own" on public.verification_requests
  for insert with check (profile_id = auth.uid());
create policy "verification: admin review" on public.verification_requests
  for update using (public.is_admin());

-- ---------- notifications ----------
create policy "notifications: own" on public.notifications
  for select using (profile_id = auth.uid());
create policy "notifications: mark read" on public.notifications
  for update using (profile_id = auth.uid());
create policy "notifications: dismiss" on public.notifications
  for delete using (profile_id = auth.uid());

-- ---------- realtime ----------
alter publication supabase_realtime add table public.messages;
alter publication supabase_realtime add table public.conversation_participants;
alter publication supabase_realtime add table public.notifications;
alter publication supabase_realtime add table public.matches;

-- ---------- storage buckets ----------
insert into storage.buckets (id, name, public) values
  ('avatars', 'avatars', true),
  ('covers', 'covers', true),
  ('chat-media', 'chat-media', false),
  ('verification', 'verification', false)
on conflict (id) do nothing;

create policy "avatars: public read" on storage.objects
  for select using (bucket_id in ('avatars', 'covers'));
create policy "avatars: owner write" on storage.objects
  for insert with check (
    bucket_id in ('avatars', 'covers', 'chat-media', 'verification')
    and (storage.foldername(name))[1] = auth.uid()::text
  );
create policy "media: owner or recipient read" on storage.objects
  for select using (
    bucket_id = 'chat-media' and auth.role() = 'authenticated'
  );
create policy "verification: admin read" on storage.objects
  for select using (
    bucket_id = 'verification'
    and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin())
  );
