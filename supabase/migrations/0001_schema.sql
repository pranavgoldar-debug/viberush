-- ============================================================
-- VibeRush · 0001_schema.sql — core tables, enums, indexes
-- ============================================================
create extension if not exists "uuid-ossp";
create extension if not exists "postgis";        -- geo queries for distance filters
create extension if not exists "pg_trgm";        -- fuzzy search on names/cities

-- ---------- Enums ----------
create type swipe_action      as enum ('like', 'pass', 'super_like');
create type match_status      as enum ('active', 'unmatched', 'blocked');
create type friendship_status as enum ('pending', 'accepted', 'declined');
create type group_privacy     as enum ('public', 'private');
create type group_role        as enum ('owner', 'admin', 'member');
create type rsvp_status       as enum ('going', 'interested', 'declined');
create type message_kind      as enum ('text', 'image', 'video', 'system');
create type notification_kind as enum ('match', 'message', 'event_reminder', 'event_invite', 'group_invite', 'group_join', 'verification', 'system');
create type report_reason     as enum ('fake_profile', 'harassment', 'inappropriate_content', 'underage', 'safety_concern', 'spam', 'other');
create type report_status     as enum ('open', 'under_review', 'resolved', 'dismissed');
create type verification_status as enum ('pending', 'approved', 'rejected');
create type nightlife_activity as enum ('clubbing', 'bar_hopping', 'live_music', 'karaoke', 'rooftop_lounges', 'festivals', 'house_parties', 'pub_quiz', 'late_night_food', 'comedy_nights');

-- ---------- Profiles (1:1 with auth.users) ----------
create table public.profiles (
  id              uuid primary key references auth.users(id) on delete cascade,
  username        text unique not null check (username ~ '^[a-z0-9_]{3,24}$'),
  display_name    text not null check (char_length(display_name) between 1 and 50),
  avatar_url      text,
  cover_url       text,
  bio             text check (char_length(bio) <= 500),
  birth_date      date not null,
  gender          text,
  city            text not null,
  country         text,
  location        geography(point, 4326),          -- powers the distance filter
  interests       text[] default '{}',
  music_genres    text[] default '{}',
  activities      nightlife_activity[] default '{}',
  social_links    jsonb default '{}'::jsonb,        -- { instagram, spotify, tiktok }
  is_verified     boolean not null default false,
  is_admin        boolean not null default false,
  is_banned       boolean not null default false,
  emergency_contact jsonb,                          -- { name, phone, relationship }
  last_active_at  timestamptz default now(),
  onboarded       boolean not null default false,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  constraint adults_only check (birth_date <= (current_date - interval '21 years'))
);
create index profiles_city_idx     on public.profiles using gin (city gin_trgm_ops);
create index profiles_location_idx on public.profiles using gist (location);
create index profiles_active_idx   on public.profiles (last_active_at desc);

-- Discovery preferences (separate table keeps profile reads light)
create table public.discovery_preferences (
  profile_id      uuid primary key references public.profiles(id) on delete cascade,
  min_age         int not null default 21 check (min_age >= 21),
  max_age         int not null default 45 check (max_age >= 21),
  max_distance_km int not null default 25 check (max_distance_km between 1 and 200),
  activities      nightlife_activity[] default '{}',
  show_me         text not null default 'everyone',
  is_discoverable boolean not null default true,
  updated_at      timestamptz not null default now(),
  constraint age_range_valid check (max_age >= min_age)
);

-- ---------- Swipes & Matches ----------
create table public.swipes (
  id          uuid primary key default uuid_generate_v4(),
  swiper_id   uuid not null references public.profiles(id) on delete cascade,
  swipee_id   uuid not null references public.profiles(id) on delete cascade,
  action      swipe_action not null,
  created_at  timestamptz not null default now(),
  unique (swiper_id, swipee_id),
  constraint no_self_swipe check (swiper_id <> swipee_id)
);
create index swipes_swipee_idx on public.swipes (swipee_id, action);

create table public.matches (
  id          uuid primary key default uuid_generate_v4(),
  user_a      uuid not null references public.profiles(id) on delete cascade,
  user_b      uuid not null references public.profiles(id) on delete cascade,
  status      match_status not null default 'active',
  matched_at  timestamptz not null default now(),
  constraint ordered_pair check (user_a < user_b),
  unique (user_a, user_b)
);
create index matches_user_a_idx on public.matches (user_a) where status = 'active';
create index matches_user_b_idx on public.matches (user_b) where status = 'active';

-- ---------- Friendships ----------
create table public.friendships (
  id            uuid primary key default uuid_generate_v4(),
  requester_id  uuid not null references public.profiles(id) on delete cascade,
  addressee_id  uuid not null references public.profiles(id) on delete cascade,
  status        friendship_status not null default 'pending',
  created_at    timestamptz not null default now(),
  responded_at  timestamptz,
  unique (requester_id, addressee_id),
  constraint no_self_friend check (requester_id <> addressee_id)
);

-- ---------- Groups ----------
create table public.groups (
  id            uuid primary key default uuid_generate_v4(),
  owner_id      uuid not null references public.profiles(id) on delete cascade,
  name          text not null check (char_length(name) between 3 and 60),
  slug          text unique not null,
  description   text check (char_length(description) <= 1000),
  cover_url     text,
  city          text not null,
  privacy       group_privacy not null default 'public',
  vibe_tags     text[] default '{}',
  member_limit  int check (member_limit between 2 and 500),
  created_at    timestamptz not null default now()
);
create index groups_city_idx on public.groups using gin (city gin_trgm_ops);

create table public.group_members (
  group_id    uuid not null references public.groups(id) on delete cascade,
  profile_id  uuid not null references public.profiles(id) on delete cascade,
  role        group_role not null default 'member',
  joined_at   timestamptz not null default now(),
  primary key (group_id, profile_id)
);
create index group_members_profile_idx on public.group_members (profile_id);

create table public.group_join_requests (
  id          uuid primary key default uuid_generate_v4(),
  group_id    uuid not null references public.groups(id) on delete cascade,
  profile_id  uuid not null references public.profiles(id) on delete cascade,
  message     text check (char_length(message) <= 300),
  status      friendship_status not null default 'pending',
  created_at  timestamptz not null default now(),
  unique (group_id, profile_id)
);

-- ---------- Events ----------
create table public.events (
  id            uuid primary key default uuid_generate_v4(),
  host_id       uuid not null references public.profiles(id) on delete cascade,
  group_id      uuid references public.groups(id) on delete set null,
  title         text not null check (char_length(title) between 3 and 100),
  description   text check (char_length(description) <= 2000),
  cover_url     text,
  venue_name    text not null,
  address       text,
  city          text not null,
  location      geography(point, 4326),
  starts_at     timestamptz not null,
  ends_at       timestamptz,
  capacity      int check (capacity between 2 and 10000),
  is_public     boolean not null default true,
  dress_code    text,
  music_genres  text[] default '{}',
  cover_charge  numeric(8,2),
  currency      text default 'USD',
  created_at    timestamptz not null default now(),
  constraint ends_after_start check (ends_at is null or ends_at > starts_at)
);
create index events_city_time_idx on public.events (city, starts_at);
create index events_location_idx  on public.events using gist (location);

create table public.event_rsvps (
  event_id    uuid not null references public.events(id) on delete cascade,
  profile_id  uuid not null references public.profiles(id) on delete cascade,
  status      rsvp_status not null default 'going',
  plus_ones   int not null default 0 check (plus_ones between 0 and 5),
  reminded_at timestamptz,
  created_at  timestamptz not null default now(),
  primary key (event_id, profile_id)
);
create index event_rsvps_profile_idx on public.event_rsvps (profile_id, status);

-- ---------- Conversations & Messages ----------
create table public.conversations (
  id          uuid primary key default uuid_generate_v4(),
  match_id    uuid references public.matches(id) on delete cascade,
  group_id    uuid references public.groups(id) on delete cascade,
  created_at  timestamptz not null default now(),
  constraint one_parent check (
    (match_id is not null and group_id is null) or
    (match_id is null and group_id is not null)
  ),
  unique (match_id),
  unique (group_id)
);

create table public.conversation_participants (
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  profile_id      uuid not null references public.profiles(id) on delete cascade,
  last_read_at    timestamptz not null default now(),  -- read receipts
  is_typing       boolean not null default false,      -- typing indicator via realtime
  joined_at       timestamptz not null default now(),
  primary key (conversation_id, profile_id)
);
create index conv_participants_profile_idx on public.conversation_participants (profile_id);

create table public.messages (
  id              uuid primary key default uuid_generate_v4(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id       uuid not null references public.profiles(id) on delete cascade,
  kind            message_kind not null default 'text',
  body            text check (char_length(body) <= 4000),
  media_url       text,
  created_at      timestamptz not null default now(),
  edited_at       timestamptz,
  deleted_at      timestamptz,
  constraint has_content check (body is not null or media_url is not null)
);
create index messages_conversation_idx on public.messages (conversation_id, created_at desc);

-- ---------- Safety ----------
create table public.blocks (
  blocker_id  uuid not null references public.profiles(id) on delete cascade,
  blocked_id  uuid not null references public.profiles(id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  constraint no_self_block check (blocker_id <> blocked_id)
);

create table public.reports (
  id            uuid primary key default uuid_generate_v4(),
  reporter_id   uuid not null references public.profiles(id) on delete cascade,
  reported_id   uuid not null references public.profiles(id) on delete cascade,
  reason        report_reason not null,
  details       text check (char_length(details) <= 2000),
  evidence_urls text[] default '{}',
  status        report_status not null default 'open',
  resolved_by   uuid references public.profiles(id),
  resolution    text,
  created_at    timestamptz not null default now(),
  resolved_at   timestamptz
);
create index reports_status_idx on public.reports (status, created_at desc);

create table public.verification_requests (
  id          uuid primary key default uuid_generate_v4(),
  profile_id  uuid not null references public.profiles(id) on delete cascade,
  selfie_url  text not null,                 -- pose-matched selfie, private bucket
  status      verification_status not null default 'pending',
  reviewed_by uuid references public.profiles(id),
  notes       text,
  created_at  timestamptz not null default now(),
  reviewed_at timestamptz
);
create index verification_pending_idx on public.verification_requests (status, created_at);

-- ---------- Notifications ----------
create table public.notifications (
  id          uuid primary key default uuid_generate_v4(),
  profile_id  uuid not null references public.profiles(id) on delete cascade,
  kind        notification_kind not null,
  title       text not null,
  body        text,
  data        jsonb default '{}'::jsonb,      -- deep-link payload: { match_id, event_id, ... }
  read_at     timestamptz,
  created_at  timestamptz not null default now()
);
create index notifications_inbox_idx on public.notifications (profile_id, created_at desc);
