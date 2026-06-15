// Demo data used by the UI when Supabase env vars are absent
// (so the design can be reviewed without a backend) and by Storybook-style previews.
import type { Conversation, DiscoveryCandidate, Group, Message, AppNotification, VibeEvent } from './types';

const avatar = (seed: string) => `https://api.dicebear.com/9.x/adventurer/svg?seed=${seed}&backgroundColor=1e1b2e`;

export const MOCK_CANDIDATES: DiscoveryCandidate[] = [
  {
    id: 'c1', username: 'mayanights', display_name: 'Maya', age: 27, city: 'Austin',
    avatar_url: avatar('mayanights'),
    bio: 'Salsa on Fridays, techno on Saturdays. New to Austin — show me where the locals go 💃',
    interests: ['dancing', 'street food', 'photography'],
    music_genres: ['techno', 'latin', 'house'],
    activities: ['clubbing', 'live_music', 'late_night_food'],
    is_verified: true, distance_km: 1.2,
  },
  {
    id: 'c2', username: 'devafterdark', display_name: 'Dev', age: 29, city: 'Austin',
    avatar_url: avatar('devafterdark'),
    bio: 'Product guy by day, vinyl DJ by night. Always down for rooftop sessions and 2am dosas.',
    interests: ['djing', 'startups', 'cricket'],
    music_genres: ['house', 'disco', 'bollywood'],
    activities: ['rooftop_lounges', 'clubbing', 'late_night_food'],
    is_verified: true, distance_km: 0.8,
  },
  {
    id: 'c3', username: 'zoeoffbeat', display_name: 'Zoe', age: 24, city: 'Austin',
    avatar_url: avatar('zoeoffbeat'),
    bio: 'Karaoke queen 🎤 Will battle you on any 2000s pop song. Loser buys tteokbokki.',
    interests: ['karaoke', 'k-pop', 'thrifting'],
    music_genres: ['k-pop', 'pop', 'r&b'],
    activities: ['karaoke', 'bar_hopping', 'house_parties'],
    is_verified: false, distance_km: 2.4,
  },
  {
    id: 'c4', username: 'lucasonloop', display_name: 'Lucas', age: 31, city: 'Austin',
    avatar_url: avatar('lucasonloop'),
    bio: 'French expat, six months in town. Looking for a festival crew for fall season 🎪',
    interests: ['festivals', 'climbing', 'wine'],
    music_genres: ['electronic', 'indie', 'afrobeats'],
    activities: ['festivals', 'live_music', 'bar_hopping'],
    is_verified: true, distance_km: 3.1,
  },
  {
    id: 'c5', username: 'amaravibes', display_name: 'Amara', age: 27, city: 'Austin',
    avatar_url: avatar('amaravibes'),
    bio: 'Afrobeats > everything. Building the most reliable pre-game crew in East Austin.',
    interests: ['afrobeats', 'cooking', 'sneakers'],
    music_genres: ['afrobeats', 'amapiano', 'hip-hop'],
    activities: ['house_parties', 'clubbing', 'late_night_food'],
    is_verified: true, distance_km: 4.7,
  },
];

export const MOCK_EVENTS: VibeEvent[] = [
  {
    id: 'e1', host_id: 'c2', group_id: null,
    title: 'Rooftop Disco: Golden Hour Edition',
    description: 'Sunset set on the rooftop, disco and house all night. First 20 RSVPs skip the line.',
    cover_url: null, venue_name: 'The Violet Crown Rooftop', address: '614 Congress Ave',
    city: 'Austin', starts_at: new Date(Date.now() + 2 * 864e5).toISOString(), ends_at: null,
    capacity: 120, is_public: true, dress_code: 'Smart casual — no flip-flops',
    music_genres: ['disco', 'house'], cover_charge: 15, going_count: 38,
    host: { display_name: 'Dev', avatar_url: avatar('devafterdark'), is_verified: true },
  },
  {
    id: 'e2', host_id: 'c5', group_id: 'g1',
    title: 'Amapiano Night Pre-Game',
    description: 'Group pre-game before the Kelela afterparty. BYOB, playlist is communal property.',
    cover_url: null, venue_name: "Amara's Place", address: 'E 6th St',
    city: 'Austin', starts_at: new Date(Date.now() + 5 * 864e5).toISOString(), ends_at: null,
    capacity: 25, is_public: false, dress_code: null,
    music_genres: ['amapiano', 'afrobeats'], cover_charge: null, going_count: 14,
    host: { display_name: 'Amara', avatar_url: avatar('amaravibes'), is_verified: true },
  },
  {
    id: 'e3', host_id: 'c3', group_id: null,
    title: 'Comedy Cellar Crawl',
    description: 'Three venues, six comics, one night. We walk between sets — wear comfortable shoes.',
    cover_url: null, venue_name: 'Cap City Comedy Club', address: '8120 Research Blvd',
    city: 'Austin', starts_at: new Date(Date.now() + 7 * 864e5).toISOString(), ends_at: null,
    capacity: 16, is_public: true, dress_code: null,
    music_genres: [], cover_charge: 25, going_count: 9,
    host: { display_name: 'Nina', avatar_url: avatar('ninarossi'), is_verified: false },
  },
];

export const MOCK_GROUPS: Group[] = [
  {
    id: 'g1', owner_id: 'c5', name: 'East Side Pre-Game Collective', slug: 'east-side-pregame',
    description: 'We meet at 9, we leave together, we get home safe. Afrobeats-leaning but all vibes welcome.',
    cover_url: null, city: 'Austin', privacy: 'public',
    vibe_tags: ['afrobeats', 'pregame', 'east austin'], member_count: 24,
    created_at: new Date(Date.now() - 40 * 864e5).toISOString(),
  },
  {
    id: 'g2', owner_id: 'c4', name: 'Festival Season Crew', slug: 'festival-season-crew',
    description: 'Splitting rides, camp gear, and sunrise sets. ACL → EDC pipeline.',
    cover_url: null, city: 'Austin', privacy: 'public',
    vibe_tags: ['festivals', 'camping', 'edm'], member_count: 41,
    created_at: new Date(Date.now() - 90 * 864e5).toISOString(),
  },
  {
    id: 'g3', owner_id: 'c3', name: 'Tuesday Karaoke Mafia', slug: 'tuesday-karaoke-mafia',
    description: 'Private room karaoke every Tuesday. Invite only — we take the rotation seriously.',
    cover_url: null, city: 'Austin', privacy: 'private',
    vibe_tags: ['karaoke', 'weeknight'], member_count: 8,
    created_at: new Date(Date.now() - 200 * 864e5).toISOString(),
  },
];

export const MOCK_CONVERSATIONS: Conversation[] = [
  {
    id: 'cv1', match_id: 'm1', group_id: null, title: 'Maya', avatar_url: avatar('mayanights'),
    unread: 2, is_group: false,
    last_message: {
      id: 'msg1', conversation_id: 'cv1', sender_id: 'c1', kind: 'text',
      body: "Okay your profile says vinyl DJ — prove it. What's the first record you'd play tonight? 👀",
      media_url: null, created_at: new Date(Date.now() - 12 * 60000).toISOString(),
    },
  },
  {
    id: 'cv2', match_id: null, group_id: 'g1', title: 'East Side Pre-Game Collective',
    avatar_url: null, unread: 5, is_group: true,
    last_message: {
      id: 'msg2', conversation_id: 'cv2', sender_id: 'c5', kind: 'text',
      body: 'Address drops at 8pm. Bring your own cup, the planet thanks you 🌍',
      media_url: null, created_at: new Date(Date.now() - 55 * 60000).toISOString(),
    },
  },
  {
    id: 'cv3', match_id: 'm2', group_id: null, title: 'Lucas', avatar_url: avatar('lucasonloop'),
    unread: 0, is_group: false,
    last_message: {
      id: 'msg3', conversation_id: 'cv3', sender_id: 'me', kind: 'text',
      body: 'Deal — you grab tickets, I sort the ride share.',
      media_url: null, created_at: new Date(Date.now() - 5 * 3600e3).toISOString(),
    },
  },
];

export const MOCK_MESSAGES: Message[] = [
  { id: 'm1', conversation_id: 'cv1', sender_id: 'c1', kind: 'text', body: 'Heyy, we matched! 🎉', media_url: null, created_at: new Date(Date.now() - 60 * 60000).toISOString() },
  { id: 'm2', conversation_id: 'cv1', sender_id: 'me', kind: 'text', body: 'Finally, someone who has techno AND latin on their profile. Range.', media_url: null, created_at: new Date(Date.now() - 50 * 60000).toISOString() },
  { id: 'm3', conversation_id: 'cv1', sender_id: 'c1', kind: 'text', body: 'Versatility is a lifestyle 💅 Are you going to that rooftop disco thing Friday?', media_url: null, created_at: new Date(Date.now() - 40 * 60000).toISOString() },
  { id: 'm4', conversation_id: 'cv1', sender_id: 'me', kind: 'text', body: "I'm hosting it 😏", media_url: null, created_at: new Date(Date.now() - 30 * 60000).toISOString() },
  { id: 'm5', conversation_id: 'cv1', sender_id: 'c1', kind: 'text', body: "Okay your profile says vinyl DJ — prove it. What's the first record you'd play tonight? 👀", media_url: null, created_at: new Date(Date.now() - 12 * 60000).toISOString() },
];

export const MOCK_NOTIFICATIONS: AppNotification[] = [
  { id: 'n1', kind: 'match', title: "It's a vibe! 🎉", body: 'You and Maya matched — say hi and plan tonight.', data: { match_id: 'm1' }, read_at: null, created_at: new Date(Date.now() - 70 * 60000).toISOString() },
  { id: 'n2', kind: 'event_reminder', title: 'Starting soon: Rooftop Disco', body: 'Doors at 7:00 PM — The Violet Crown Rooftop', data: { event_id: 'e1' }, read_at: null, created_at: new Date(Date.now() - 3 * 3600e3).toISOString() },
  { id: 'n3', kind: 'group_invite', title: 'Festival Season Crew invited you', body: 'Lucas added you to the crew for ACL weekend.', data: { group_id: 'g2' }, read_at: new Date().toISOString(), created_at: new Date(Date.now() - 26 * 3600e3).toISOString() },
];

export const MOCK_ME = {
  id: 'me',
  username: 'pranav_afterhours',
  display_name: 'Pranav',
  avatar_url: avatar('pranav'),
  cover_url: null,
  bio: 'New in town, fluent in house music and late-night food spots. Building the perfect Friday crew.',
  birth_date: '1998-03-14',
  gender: 'male',
  city: 'Austin',
  country: 'USA',
  interests: ['djing', 'street food', 'travel', 'photography'],
  music_genres: ['house', 'disco', 'afrobeats'],
  activities: ['clubbing', 'rooftop_lounges', 'late_night_food'] as const,
  social_links: { instagram: '@pranav.afterhours', spotify: 'pranav-rush' },
  is_verified: true,
  is_admin: true,
  last_active_at: new Date().toISOString(),
  onboarded: true,
};

export const MOCK_MATCHES = [
  { id: 'm1', profile: MOCK_CANDIDATES[0], matched_at: new Date(Date.now() - 70 * 60000).toISOString(), conversation_id: 'cv1' },
  { id: 'm2', profile: MOCK_CANDIDATES[3], matched_at: new Date(Date.now() - 2 * 864e5).toISOString(), conversation_id: 'cv3' },
  { id: 'm3', profile: MOCK_CANDIDATES[4], matched_at: new Date(Date.now() - 4 * 864e5).toISOString(), conversation_id: null },
];

export const MOCK_ADMIN_REPORTS = [
  { id: 'r1', reporter: 'Zoe', reported: 'partyking_99', reason: 'spam', details: 'Promoting ticket resale links in three different group chats.', status: 'open', created_at: new Date(Date.now() - 5 * 3600e3).toISOString() },
  { id: 'r2', reporter: 'Lucas', reported: 'mystery_user', reason: 'fake_profile', details: 'Photos are AI-generated, refuses verification.', status: 'under_review', created_at: new Date(Date.now() - 28 * 3600e3).toISOString() },
  { id: 'r3', reporter: 'Maya', reported: 'late_larry', reason: 'safety_concern', details: 'Showed up intoxicated and made the group uncomfortable.', status: 'resolved', created_at: new Date(Date.now() - 4 * 864e5).toISOString() },
];

export const MOCK_VERIFICATIONS = [
  { id: 'v1', profile: { display_name: 'Nina Rossi', username: 'ninarossi', avatar_url: avatar('ninarossi') }, status: 'pending', created_at: new Date(Date.now() - 2 * 3600e3).toISOString() },
  { id: 'v2', profile: { display_name: 'Tom Okafor', username: 'tomafterten', avatar_url: avatar('tomafterten') }, status: 'pending', created_at: new Date(Date.now() - 9 * 3600e3).toISOString() },
];
