# Integrations (stubs only)

Nothing here runs yet. These files define the seams for later phases.

**Security rule:** no token, key or secret is ever read or stored on the client.
Every file in this folder starts with `import 'server-only'`, so importing it from
a client component fails the build. OAuth callbacks will be Next.js route handlers,
and tokens will be stored server-side (Supabase) only.

## Social platforms (`platforms.ts`)

| Platform  | API | Scopes / notes |
| --------- | --- | -------------- |
| Instagram | Instagram API with Instagram Login (Creator/Business account; no Facebook Page needed) | `instagram_business_basic`, `instagram_business_manage_insights`, `instagram_business_content_publish`, `instagram_business_manage_comments` |
| YouTube   | YouTube Data API v3 + YouTube Analytics API (Google Cloud OAuth) | `youtube.readonly`, `yt-analytics.readonly`, `youtube.upload` |
| LinkedIn  | Share on LinkedIn (`w_member_social`) for posting; Member Post Analytics (`r_member_postAnalytics`) needs Community Management API approval | Fallback: an aggregator (e.g. Ayrshare) or CSV import of LinkedIn's analytics export |
| X         | X API v2, pay-per-use credits | Read own posts + metrics, post tweets/threads |

## Services (`services.ts`)

- **Notion**: content database sync.
- **Canva** and **Magnific**: asset generation (thumbnails, images, video).
- **Google Drive**: footage storage.
- **Anthropic API**: runs the agents (server-side, streamed logs).

## Later phases (reference)

Supabase (Postgres + Auth + Storage), Next.js route handlers or edge functions for
OAuth callbacks, scheduled jobs for agents, deployment on Vercel. When a real data
source exists, add an implementation of the repositories in `src/lib/data/` and
select it with `DATA_SOURCE`.
