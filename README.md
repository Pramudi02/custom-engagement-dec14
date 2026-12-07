# Royal Homecoming — Standalone Digital Invitation

Standalone Next.js invitation website cloned exclusively from the **Royal Homecoming** (`velvet-homecoming`) template.

## Features

- **Video Envelope Opening Gate** (`/velvet-homecoming/envelope-open.mp4` & `/velvet-homecoming/envelope-closed.webp`) with couple names, wedding date, tap-to-enter reveal, and skip button
- **Background Music** (`/velvet-homecoming/music.mp3`) with auto-start on open and floating audio toggle
- **Rising Gold Particles & Butterfly Micro-Animations** after envelope reveal
- **Hero Section** with couple portrait (`/velvet-homecoming/hero.webp`), animated lettering, date/time/venue summary
- **Our Story Timeline** with story illustration (`/velvet-homecoming/story.webp`)
- **Live Countdown Timer** & **Schedule of Events** (`FeaturedWeddingSchedule`)
- **When & Where** with Add to Calendar link and interactive Google/Apple Maps card (`LuxuryVenueMap`)
- **Captured Moments Gallery** with lightbox preview (`/royal-monarch/beach-1.webp` – `beach-6.webp`)
- **RSVP Form** with personalized guest greeting support via `?g=Guest+Name&for=couple|family|individual`

## Customization

Edit `src/data/royalHomecomingConfig.ts` to update couple names, dates, venue, story timeline, schedule events, gallery photos, and RSVP settings.

## Local Development

```bash
npm install
npm run dev
```
