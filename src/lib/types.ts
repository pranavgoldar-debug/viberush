export type NightlifeActivity =
  | 'clubbing' | 'bar_hopping' | 'live_music' | 'karaoke' | 'rooftop_lounges'
  | 'festivals' | 'house_parties' | 'pub_quiz' | 'late_night_food' | 'comedy_nights';

export interface Profile {
  id: string;
  username: string;
  display_name: string;
  avatar_url: string | null;
  cover_url: string | null;
  bio: string | null;
  birth_date: string;
  gender: string | null;
  city: string;
  country: string | null;
  interests: string[];
  music_genres: string[];
  activities: NightlifeActivity[];
  social_links: Record<string, string>;
  is_verified: boolean;
  is_admin: boolean;
  last_active_at: string;
  onboarded: boolean;
}

export interface DiscoveryCandidate {
  id: string;
  username: string;
  display_name: string;
  avatar_url: string | null;
  bio: string | null;
  age: number;
  city: string;
  interests: string[];
  music_genres: string[];
  activities: NightlifeActivity[];
  is_verified: boolean;
  distance_km: number | null;
}

export interface Group {
  id: string;
  owner_id: string;
  name: string;
  slug: string;
  description: string | null;
  cover_url: string | null;
  city: string;
  privacy: 'public' | 'private';
  vibe_tags: string[];
  member_count?: number;
  created_at: string;
}

export interface VibeEvent {
  id: string;
  host_id: string;
  group_id: string | null;
  title: string;
  description: string | null;
  cover_url: string | null;
  venue_name: string;
  address: string | null;
  city: string;
  starts_at: string;
  ends_at: string | null;
  capacity: number | null;
  is_public: boolean;
  dress_code: string | null;
  music_genres: string[];
  cover_charge: number | null;
  going_count?: number;
  host?: Pick<Profile, 'display_name' | 'avatar_url' | 'is_verified'>;
}

export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  kind: 'text' | 'image' | 'video' | 'system';
  body: string | null;
  media_url: string | null;
  created_at: string;
}

export interface Conversation {
  id: string;
  match_id: string | null;
  group_id: string | null;
  title: string;
  avatar_url: string | null;
  last_message?: Message;
  unread: number;
  is_group: boolean;
}

export interface AppNotification {
  id: string;
  kind: 'match' | 'message' | 'event_reminder' | 'event_invite' | 'group_invite' | 'group_join' | 'verification' | 'system';
  title: string;
  body: string | null;
  data: Record<string, unknown>;
  read_at: string | null;
  created_at: string;
}
