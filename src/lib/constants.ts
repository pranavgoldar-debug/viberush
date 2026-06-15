export const ACTIVITIES = [
  { value: 'clubbing', label: 'Clubbing', emoji: '🪩' },
  { value: 'bar_hopping', label: 'Bar hopping', emoji: '🍸' },
  { value: 'live_music', label: 'Live music', emoji: '🎸' },
  { value: 'karaoke', label: 'Karaoke', emoji: '🎤' },
  { value: 'rooftop_lounges', label: 'Rooftop lounges', emoji: '🌆' },
  { value: 'festivals', label: 'Festivals', emoji: '🎪' },
  { value: 'house_parties', label: 'House parties', emoji: '🏠' },
  { value: 'pub_quiz', label: 'Pub quiz', emoji: '🧠' },
  { value: 'late_night_food', label: 'Late-night food', emoji: '🌮' },
  { value: 'comedy_nights', label: 'Comedy nights', emoji: '🎭' },
] as const;

export const MUSIC_GENRES = [
  'house', 'techno', 'disco', 'hip-hop', 'r&b', 'afrobeats', 'amapiano',
  'latin', 'reggaeton', 'pop', 'k-pop', 'indie', 'rock', 'jazz', 'funk',
  'deep house', 'drum & bass', 'electronic', 'bollywood',
] as const;

export const REPORT_REASONS = [
  { value: 'fake_profile', label: 'Fake profile or catfishing' },
  { value: 'harassment', label: 'Harassment or threats' },
  { value: 'inappropriate_content', label: 'Inappropriate content' },
  { value: 'underage', label: 'Appears to be under 21' },
  { value: 'safety_concern', label: 'Safety concern (in-person behavior)' },
  { value: 'spam', label: 'Spam or promotion' },
  { value: 'other', label: 'Something else' },
] as const;
