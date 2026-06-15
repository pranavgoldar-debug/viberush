# VibeRush 🎧

**Never go out alone again.** VibeRush is a social platform for the 21+ crowd to find nightlife companions — club partners, party groups, festival crews, and event buddies — built with a dark-luxury, neon-soaked design language.

![stack](https://img.shields.io/badge/Next.js-15-black) ![react](https://img.shields.io/badge/React-19-blue) ![supabase](https://img.shields.io/badge/Supabase-Postgres%20%7C%20Auth%20%7C%20Realtime-3ecf8e) ![tailwind](https://img.shields.io/badge/Tailwind-3.4-38bdf8)

---

## Features

| Area | What you get |
|---|---|
| **Auth** | Email + password, Google OAuth, email verification, forgot/reset password, 21+ age gate enforced client-side *and* by a database check constraint |
| **Discovery** | Tinder-style swipe deck (drag, fling, stamps, undo, super-like), distance/age/activity filters, PostGIS-powered feed RPC that excludes already-swiped, blocked, and banned profiles |
| **Matching** | Mutual likes create a match + private conversation atomically via a Postgres trigger, with a match celebration modal |
| **Chat** | Supabase Realtime messaging with typing indicators, read receipts (✓ / ✓✓), image sharing via Storage, unread counts, group chats |
| **Events** | Create/host events, RSVP (going / declined), capacity, cover charge, dress code, music genre tags, Google Maps embed, automatic 3-hour reminders via cron |
| **Groups** | Public groups (instant join) and private groups (join requests), vibe tags, member roles (owner/admin/member), auto-synced group chat membership |
| **Safety** | Photo verification queue, report system (7 reason categories), block/unblock, emergency contact, night-out ground rules |
| **Notifications** | In-app feed for matches, messages, reminders, invites — with mark-read and deep links |
| **Admin** | Stats dashboard, report triage queue, verification approvals, user search + ban/unban — gated by `is_admin` |
| **Demo mode** | The entire UI runs with rich mock data and **zero backend** — perfect for design review |

## Tech stack

- **Next.js 15** (App Router, React 19, Server Components, route handlers)
- **TypeScript** end to end, **Zod** validation on every API route
- **Tailwind CSS** with a custom token system (void/onyx/neon/volt/pulse) + glassmorphism utilities
- **Framer Motion** for the swipe deck, modals, and micro-interactions
- **Supabase** — Postgres (+ PostGIS, pg_trgm), Auth, Storage, Realtime, Row Level Security on every table
- **Vercel** for hosting

## Quick start (demo mode — no backend needed)

```bash
git clone <this repo> viberush && cd viberush
npm install
cp .env.example .env.local        # NEXT_PUBLIC_DEMO_MODE=true is already set
npm run dev
```

Open http://localhost:3000 — the landing page, swipe deck, chat (with auto-replies), events, groups, safety center, and admin panel all work on mock data.

## Full setup with Supabase

See **[DEPLOYMENT.md](./DEPLOYMENT.md)** for the complete production guide (Supabase project, migrations, storage buckets, Google OAuth, Realtime, cron reminders, Vercel).

## Project structure

```
src/
├── app/
│   ├── page.tsx                 # Landing page (hero, features, testimonials, FAQ)
│   ├── (auth)/                  # login, signup, forgot-password, verify-email
│   ├── (app)/                   # Authenticated app shell
│   │   ├── discover/            # Swipe deck + filters
│   │   ├── matches/             # Match grid
│   │   ├── chat/                # Conversation list + realtime threads
│   │   ├── events/              # Browse, detail (map, RSVP), host
│   │   ├── groups/              # Browse, detail, create
│   │   ├── profile/             # View + edit (avatar upload)
│   │   ├── notifications/       # Feed with mark-read
│   │   ├── safety/              # Verification, emergency contact, blocks, reports
│   │   └── settings/            # Account, notification prefs, danger zone
│   ├── admin/                   # Overview, reports, verifications, users
│   ├── api/                     # swipe, messages, events, rsvp, groups, reports, notifications, matches
│   └── auth/callback/           # OAuth code exchange
├── components/                  # ui/, landing/, app-shell/, discover/, chat/, events/, groups/, safety/, settings/, notifications/, admin/, shared/
└── lib/                         # supabase clients, auth helper, demo mode, mock data, types, constants, utils

supabase/
├── migrations/
│   ├── 0001_schema.sql          # 17 tables, 12 enums, PostGIS, indexes
│   ├── 0002_functions_triggers.sql  # match-on-mutual-like, discovery feed RPC, reminders
│   └── 0003_rls_policies.sql    # Row Level Security for every table
└── seed.sql                     # Realistic demo data
```

## Design system

Dark luxury nightlife: `void` (#07060B) base, neon purple (`#A855F7`) + electric blue (`#38BDF8`) accents, glassmorphism cards (`.glass`, `.glass-strong`), gradient text (`.text-rush`), aurora backgrounds, Space Grotesk display type over Inter body, and reduced-motion support throughout. All tokens live in `tailwind.config.ts` and `globals.css`.

## Safety by design

- Hard 21+ gate: client validation **and** `birth_date <= current_date - 21 years` check constraint
- RLS everywhere — blocked pairs can never see each other (enforced at the policy level, not just the UI)
- Reports reviewed in an admin queue; bans propagate to the discovery feed instantly
- Verification selfies stored in a private bucket, deleted after review

## License

MIT — use it, remix it, ship it.
