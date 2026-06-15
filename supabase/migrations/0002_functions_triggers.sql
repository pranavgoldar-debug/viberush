-- ============================================================
-- VibeRush · 0002_functions_triggers.sql
-- Business logic: auto-profile, match creation, notifications,
-- discovery feed RPC, unread counts
-- ============================================================

-- Auto-create a profile shell when a user signs up
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, username, display_name, birth_date, city)
  values (
    new.id,
    'user_' || substr(replace(new.id::text, '-', ''), 1, 12),
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    coalesce((new.raw_user_meta_data->>'birth_date')::date, current_date - interval '21 years'),
    coalesce(new.raw_user_meta_data->>'city', 'Unknown')
  );
  insert into public.discovery_preferences (profile_id) values (new.id);
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- updated_at maintenance
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();

-- When a mutual like happens: create match + conversation + notify both
create or replace function public.handle_swipe()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_match_id uuid;
  v_conv_id  uuid;
  a uuid; b uuid;
begin
  if new.action = 'pass' then return new; end if;

  if exists (
    select 1 from public.swipes s
    where s.swiper_id = new.swipee_id
      and s.swipee_id = new.swiper_id
      and s.action in ('like', 'super_like')
  ) then
    a := least(new.swiper_id, new.swipee_id);
    b := greatest(new.swiper_id, new.swipee_id);

    insert into public.matches (user_a, user_b)
    values (a, b)
    on conflict (user_a, user_b) do update set status = 'active'
    returning id into v_match_id;

    insert into public.conversations (match_id)
    values (v_match_id)
    on conflict (match_id) do nothing
    returning id into v_conv_id;

    if v_conv_id is not null then
      insert into public.conversation_participants (conversation_id, profile_id)
      values (v_conv_id, a), (v_conv_id, b)
      on conflict do nothing;
    end if;

    insert into public.notifications (profile_id, kind, title, body, data)
    values
      (a, 'match', 'It''s a vibe! 🎉', 'You matched — say hi and plan tonight.', jsonb_build_object('match_id', v_match_id)),
      (b, 'match', 'It''s a vibe! 🎉', 'You matched — say hi and plan tonight.', jsonb_build_object('match_id', v_match_id));
  end if;
  return new;
end $$;

create trigger on_swipe_created
  after insert on public.swipes
  for each row execute function public.handle_swipe();

-- New message → notify all other participants
create or replace function public.handle_new_message()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.notifications (profile_id, kind, title, body, data)
  select cp.profile_id, 'message',
         'New message',
         left(coalesce(new.body, 'Sent a photo'), 80),
         jsonb_build_object('conversation_id', new.conversation_id)
  from public.conversation_participants cp
  where cp.conversation_id = new.conversation_id
    and cp.profile_id <> new.sender_id;
  return new;
end $$;

create trigger on_message_created
  after insert on public.messages
  for each row execute function public.handle_new_message();

-- Group conversation bootstrap + membership sync
create or replace function public.handle_new_group()
returns trigger language plpgsql security definer set search_path = public as $$
declare v_conv uuid;
begin
  insert into public.conversations (group_id) values (new.id) returning id into v_conv;
  insert into public.group_members (group_id, profile_id, role) values (new.id, new.owner_id, 'owner');
  insert into public.conversation_participants (conversation_id, profile_id) values (v_conv, new.owner_id);
  return new;
end $$;

create trigger on_group_created
  after insert on public.groups
  for each row execute function public.handle_new_group();

create or replace function public.sync_group_chat_membership()
returns trigger language plpgsql security definer set search_path = public as $$
declare v_conv uuid;
begin
  select id into v_conv from public.conversations where group_id = coalesce(new.group_id, old.group_id);
  if tg_op = 'INSERT' then
    insert into public.conversation_participants (conversation_id, profile_id)
    values (v_conv, new.profile_id) on conflict do nothing;
  elsif tg_op = 'DELETE' then
    delete from public.conversation_participants
    where conversation_id = v_conv and profile_id = old.profile_id;
  end if;
  return coalesce(new, old);
end $$;

create trigger on_group_member_change
  after insert or delete on public.group_members
  for each row execute function public.sync_group_chat_membership();

-- ---------- Discovery feed RPC ----------
-- Returns candidates matching the caller's filters, excluding
-- already-swiped, blocked (either direction), and banned users.
create or replace function public.get_discovery_feed(p_limit int default 20)
returns table (
  id uuid, username text, display_name text, avatar_url text, bio text,
  age int, city text, interests text[], music_genres text[],
  activities nightlife_activity[], is_verified boolean, distance_km numeric
)
language sql security definer set search_path = public as $$
  select
    p.id, p.username, p.display_name, p.avatar_url, p.bio,
    date_part('year', age(p.birth_date))::int as age,
    p.city, p.interests, p.music_genres, p.activities, p.is_verified,
    case when me.location is not null and p.location is not null
         then round((st_distance(me.location, p.location) / 1000)::numeric, 1)
         else null end as distance_km
  from public.profiles p
  cross join (select location from public.profiles where id = auth.uid()) me
  join public.discovery_preferences pref on pref.profile_id = auth.uid()
  where p.id <> auth.uid()
    and p.onboarded and not p.is_banned
    and coalesce((select dp.is_discoverable from public.discovery_preferences dp where dp.profile_id = p.id), false)
    and date_part('year', age(p.birth_date)) between pref.min_age and pref.max_age
    and (pref.activities = '{}' or p.activities && pref.activities)
    and (me.location is null or p.location is null
         or st_dwithin(me.location, p.location, pref.max_distance_km * 1000))
    and not exists (select 1 from public.swipes s where s.swiper_id = auth.uid() and s.swipee_id = p.id)
    and not exists (select 1 from public.blocks b
                    where (b.blocker_id = auth.uid() and b.blocked_id = p.id)
                       or (b.blocker_id = p.id and b.blocked_id = auth.uid()))
  order by p.is_verified desc, p.last_active_at desc
  limit p_limit;
$$;

-- Unread message count per conversation for the caller
create or replace function public.get_unread_counts()
returns table (conversation_id uuid, unread bigint)
language sql security definer set search_path = public as $$
  select m.conversation_id, count(*)
  from public.messages m
  join public.conversation_participants cp
    on cp.conversation_id = m.conversation_id and cp.profile_id = auth.uid()
  where m.created_at > cp.last_read_at and m.sender_id <> auth.uid()
  group by m.conversation_id;
$$;

-- Event reminder fanout — call from a scheduled Edge Function (cron: every 15 min)
create or replace function public.send_event_reminders()
returns int language plpgsql security definer set search_path = public as $$
declare n int;
begin
  with due as (
    update public.event_rsvps r
    set reminded_at = now()
    from public.events e
    where e.id = r.event_id
      and r.status = 'going'
      and r.reminded_at is null
      and e.starts_at between now() and now() + interval '3 hours'
    returning r.profile_id, e.id as event_id, e.title, e.starts_at, e.venue_name
  )
  insert into public.notifications (profile_id, kind, title, body, data)
  select profile_id, 'event_reminder',
         'Starting soon: ' || title,
         'Doors at ' || to_char(starts_at, 'HH12:MI AM') || ' — ' || venue_name,
         jsonb_build_object('event_id', event_id)
  from due;
  get diagnostics n = row_count;
  return n;
end $$;
