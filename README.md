# StreamDash

A modern, responsive live streaming dashboard application for YouTube written in React, TypeScript, and Tailwind CSS.

## 🚀 Features

- **YouTube Live Dashboard**: Real-time monitor for concurrent viewers, likes, comments per minute, bitrate health, stream duration, and quick controls.
- **Real-Time Stream Alerts**: Live event notifications feed and spotlight banner for new subscribers, Super Chats, channel memberships, and milestones.
- **Live Chat with Bot Integration**:
  - Real-time chat feed with badge identification (Moderators, Members, Streamer).
  - Super Chats and Super Stickers highlighting.
  - Automated bot responses (e.g., `!bienvenida`, `!discord`, `!comandos`).
- **Bot Automation & Moderation**:
  - Master on/off toggle, anti-spam, link blocker, all-caps limiter, and repeat message filters.
  - Custom command editor with triggers, categories, cooldowns, and usage metrics.
- **Live Stream Analytics**:
  - Retention and concurrent audience sparkline charts, peak audience, chat velocity, and monetization summary.
- **Broadcast History**:
  - Saved past streams with duration, view counts, peak metrics, replay modal, and deletion management.
- **Streamer Account & Studio Settings**:
  - Multi-channel management (primary and secondary YouTube channels), encoder settings, moderator management, and alert preferences.

## 📦 Scripts

- `npm run dev`: Starts the Vite development server on port 3000
- `npm run build`: Type-checks with `tsc` and bundles for production with `vite build`
- `npm run lint`: Type-checks with `tsc --noEmit`
- `npm run preview`: Previews the production build
