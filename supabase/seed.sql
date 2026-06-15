-- ============================================================
-- VibeRush · seed.sql — demo data for local dev / investor demo
-- Creates 8 demo users (password: viberush-demo) + content.
-- Run with: supabase db execute --file supabase/seed.sql
-- ============================================================

-- Demo auth users (local/dev only — Supabase hashes via crypt)
insert into auth.users (id, instance_id, email, encrypted_password, email_confirmed_at, raw_user_meta_data, aud, role)
select
  uid, '00000000-0000-0000-0000-000000000000', email,
  crypt('viberush-demo', gen_salt('bf')), now(),
  jsonb_build_object('full_name', full_name), 'authenticated', 'authenticated'
from (values
  ('11111111-1111-4111-8111-111111111111'::uuid, 'maya@demo.viberush.app',   'Maya Castillo'),
  ('22222222-2222-4222-8222-222222222222'::uuid, 'dev@demo.viberush.app',    'Dev Sharma'),
  ('33333333-3333-4333-8333-333333333333'::uuid, 'zoe@demo.viberush.app',    'Zoe Park'),
  ('44444444-4444-4444-8444-444444444444'::uuid, 'lucas@demo.viberush.app',  'Lucas Moreau'),
  ('55555555-5555-4555-8555-555555555555'::uuid, 'amara@demo.viberush.app',  'Amara Okafor'),
  ('66666666-6666-4666-8666-666666666666'::uuid, 'felix@demo.viberush.app',  'Felix Tan'),
  ('77777777-7777-4777-8777-777777777777'::uuid, 'nina@demo.viberush.app',   'Nina Rossi'),
  ('88888888-8888-4888-8888-888888888888'::uuid, 'admin@demo.viberush.app',  'Riley Admin')
) as t(uid, email, full_name)
on conflict (id) do nothing;

-- Rich profiles (trigger already created shells; upgrade them)
update public.profiles set
  username = v.username, display_name = v.display_name,
  avatar_url = 'https://api.dicebear.com/9.x/adventurer/svg?seed=' || v.username,
  bio = v.bio, birth_date = v.birth_date::date, gender = v.gender,
  city = v.city, country = v.country,
  location = st_geogfromtext(v.geo),
  interests = v.interests, music_genres = v.genres,
  activities = v.acts::nightlife_activity[],
  social_links = v.socials::jsonb,
  is_verified = v.verified, onboarded = true,
  is_admin = (v.username = 'rileyadmin')
from (values
  ('11111111-1111-4111-8111-111111111111'::uuid, 'mayanights', 'Maya Castillo',
   'Salsa on Fridays, techno on Saturdays. New to Austin — show me where the locals go 💃',
   '1999-04-12', 'female', 'Austin', 'USA', 'POINT(-97.7431 30.2672)',
   array['dancing','street food','photography'], array['techno','latin','house'],
   '{clubbing,live_music,late_night_food}', '{"instagram":"@maya.nights","spotify":"mayac"}', true),
  ('22222222-2222-4222-8222-222222222222'::uuid, 'devafterdark', 'Dev Sharma',
   'Product guy by day, vinyl DJ by night. Always down for rooftop sessions and 2am dosas.',
   '1996-11-03', 'male', 'Austin', 'USA', 'POINT(-97.7505 30.2710)',
   array['djing','startups','cricket'], array['house','disco','bollywood'],
   '{rooftop_lounges,clubbing,late_night_food}', '{"instagram":"@dev.afterdark"}', true),
  ('33333333-3333-4333-8333-333333333333'::uuid, 'zoeoffbeat', 'Zoe Park',
   'Karaoke queen 🎤 Will battle you on any 2000s pop song. Loser buys tteokbokki.',
   '2001-07-21', 'female', 'Austin', 'USA', 'POINT(-97.7390 30.2650)',
   array['karaoke','k-pop','thrifting'], array['k-pop','pop','r&b'],
   '{karaoke,bar_hopping,house_parties}', '{"instagram":"@zoe.offbeat","tiktok":"@zoepark"}', false),
  ('44444444-4444-4444-8444-444444444444'::uuid, 'lucasonloop', 'Lucas Moreau',
   'French expat, six months in town. Looking for a festival crew for fall season 🎪',
   '1995-02-28', 'male', 'Austin', 'USA', 'POINT(-97.7600 30.2800)',
   array['festivals','climbing','wine'], array['electronic','indie','afrobeats'],
   '{festivals,live_music,bar_hopping}', '{"instagram":"@lucas.onloop"}', true),
  ('55555555-5555-4555-8555-555555555555'::uuid, 'amaravibes', 'Amara Okafor',
   'Afrobeats > everything. Building the most reliable pre-game crew in East Austin.',
   '1998-09-15', 'female', 'Austin', 'USA', 'POINT(-97.7200 30.2630)',
   array['afrobeats','cooking','sneakers'], array['afrobeats','amapiano','hip-hop'],
   '{house_parties,clubbing,late_night_food}', '{"instagram":"@amara.vibes"}', true),
  ('66666666-6666-4666-8666-666666666666'::uuid, 'felixtansolo', 'Felix Tan',
   'Travels for work, parties for fun. In a new city every month — VibeRush is my cheat code.',
   '1994-12-08', 'male', 'Austin', 'USA', 'POINT(-97.7480 30.2580)',
   array['travel','jazz','poker'], array['jazz','funk','deep house'],
   '{rooftop_lounges,live_music,comedy_nights}', '{"instagram":"@felix.tansolo"}', false),
  ('77777777-7777-4777-8777-777777777777'::uuid, 'ninarossi', 'Nina Rossi',
   'Comedy nights + dive bars. I rate every margarita in this city. Current champion: unknown.',
   '2000-05-30', 'female', 'Austin', 'USA', 'POINT(-97.7550 30.2690)',
   array['standup','margaritas','vintage film'], array['indie','rock','disco'],
   '{comedy_nights,bar_hopping,pub_quiz}', '{"instagram":"@nina.rossi"}', false),
  ('88888888-8888-4888-8888-888888888888'::uuid, 'rileyadmin', 'Riley Admin',
   'VibeRush trust & safety.', '1992-01-01', null, 'Austin', 'USA', 'POINT(-97.7431 30.2672)',
   array[]::text[], array[]::text[], '{}', '{}', true)
) as v(id, username, display_name, bio, birth_date, gender, city, country, geo, interests, genres, acts, socials, verified)
where profiles.id = v.id;

-- Swipes → trigger creates matches, conversations, notifications
insert into public.swipes (swiper_id, swipee_id, action) values
  ('11111111-1111-4111-8111-111111111111', '22222222-2222-4222-8222-222222222222', 'like'),
  ('22222222-2222-4222-8222-222222222222', '11111111-1111-4111-8111-111111111111', 'like'),
  ('33333333-3333-4333-8333-333333333333', '44444444-4444-4444-8444-444444444444', 'super_like'),
  ('44444444-4444-4444-8444-444444444444', '33333333-3333-4333-8333-333333333333', 'like'),
  ('55555555-5555-4555-8555-555555555555', '11111111-1111-4111-8111-111111111111', 'like')
on conflict do nothing;

-- Groups (trigger creates group chat + owner membership)
insert into public.groups (id, owner_id, name, slug, description, city, privacy, vibe_tags) values
  ('aaaaaaa1-0000-4000-8000-00000000000a', '55555555-5555-4555-8555-555555555555',
   'East Side Pre-Game Collective', 'east-side-pregame',
   'We meet at 9, we leave together, we get home safe. Afrobeats-leaning but all vibes welcome.',
   'Austin', 'public', array['afrobeats','pregame','east austin']),
  ('aaaaaaa2-0000-4000-8000-00000000000b', '44444444-4444-4444-8444-444444444444',
   'Festival Season Crew', 'festival-season-crew',
   'Splitting rides, camp gear, and sunrise sets. ACL → EDC pipeline.',
   'Austin', 'public', array['festivals','camping','edm']),
  ('aaaaaaa3-0000-4000-8000-00000000000c', '33333333-3333-4333-8333-333333333333',
   'Tuesday Karaoke Mafia', 'tuesday-karaoke-mafia',
   'Private room karaoke every Tuesday. Invite only — we take the rotation seriously.',
   'Austin', 'private', array['karaoke','weeknight'])
on conflict (id) do nothing;

insert into public.group_members (group_id, profile_id, role) values
  ('aaaaaaa1-0000-4000-8000-00000000000a', '11111111-1111-4111-8111-111111111111', 'member'),
  ('aaaaaaa1-0000-4000-8000-00000000000a', '22222222-2222-4222-8222-222222222222', 'admin'),
  ('aaaaaaa2-0000-4000-8000-00000000000b', '66666666-6666-4666-8666-666666666666', 'member'),
  ('aaaaaaa2-0000-4000-8000-00000000000b', '77777777-7777-4777-8777-777777777777', 'member')
on conflict do nothing;

-- Events
insert into public.events (id, host_id, group_id, title, description, venue_name, address, city, location, starts_at, ends_at, capacity, is_public, dress_code, music_genres, cover_charge) values
  ('eeeeeee1-0000-4000-8000-00000000000a', '22222222-2222-4222-8222-222222222222', null,
   'Rooftop Disco: Golden Hour Edition',
   'Sunset set on the rooftop, disco and house all night. First 20 RSVPs skip the line.',
   'The Violet Crown Rooftop', '614 Congress Ave', 'Austin',
   st_geogfromtext('POINT(-97.7426 30.2680)'),
   now() + interval '2 days' + interval '19 hours', now() + interval '3 days', 120, true,
   'Smart casual — no flip-flops', array['disco','house'], 15.00),
  ('eeeeeee2-0000-4000-8000-00000000000b', '55555555-5555-4555-8555-555555555555',
   'aaaaaaa1-0000-4000-8000-00000000000a',
   'Amapiano Night Pre-Game',
   'Group pre-game before the Kelela afterparty. BYOB, playlist is communal property.',
   'Amara''s Place', 'E 6th St', 'Austin',
   st_geogfromtext('POINT(-97.7210 30.2640)'),
   now() + interval '5 days' + interval '21 hours', null, 25, false,
   null, array['amapiano','afrobeats'], null),
  ('eeeeeee3-0000-4000-8000-00000000000c', '77777777-7777-4777-8777-777777777777', null,
   'Comedy Cellar Crawl',
   'Three venues, six comics, one night. We walk between sets — wear comfortable shoes.',
   'Cap City Comedy Club', '8120 Research Blvd', 'Austin',
   st_geogfromtext('POINT(-97.7170 30.3580)'),
   now() + interval '7 days' + interval '20 hours', null, 16, true,
   null, array[]::text[], 25.00)
on conflict (id) do nothing;

insert into public.event_rsvps (event_id, profile_id, status, plus_ones) values
  ('eeeeeee1-0000-4000-8000-00000000000a', '11111111-1111-4111-8111-111111111111', 'going', 1),
  ('eeeeeee1-0000-4000-8000-00000000000a', '33333333-3333-4333-8333-333333333333', 'going', 0),
  ('eeeeeee1-0000-4000-8000-00000000000a', '66666666-6666-4666-8666-666666666666', 'interested', 0),
  ('eeeeeee3-0000-4000-8000-00000000000c', '44444444-4444-4444-8444-444444444444', 'going', 0)
on conflict do nothing;

-- A conversation starter in the Maya × Dev match
insert into public.messages (conversation_id, sender_id, body)
select c.id, '11111111-1111-4111-8111-111111111111',
       'Okay your profile says vinyl DJ — prove it. What''s the first record you''d play tonight? 👀'
from public.conversations c
join public.matches m on m.id = c.match_id
where m.user_a = least('11111111-1111-4111-8111-111111111111'::uuid, '22222222-2222-4222-8222-222222222222'::uuid)
limit 1;

-- One open report so the admin panel has data
insert into public.reports (reporter_id, reported_id, reason, details) values
  ('77777777-7777-4777-8777-777777777777', '66666666-6666-4666-8666-666666666666',
   'spam', 'Sent the same promo message in two different group chats.');

-- One pending verification request
insert into public.verification_requests (profile_id, selfie_url) values
  ('33333333-3333-4333-8333-333333333333', 'verification/33333333-3333-4333-8333-333333333333/selfie.jpg');
