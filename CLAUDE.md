# Adriot Content OS — front end

Web app where AI agents do most of the content work for the Adriot personal brand
(Instagram, YouTube, LinkedIn, X). Aditya is "mission controller": sets the brand,
films, approves drafts and schedules posts. Full brief: `ADRIOT_CONTENT_OS_SPEC.pdf` (v1).
Brand: `Adriot Brand Guidelines.pdf` (Nov 30, 2026), loaded into the Brand Brain seed.

**This phase is front end only.** All data is mock data behind a typed repository
layer. No real OAuth, API calls, posting, database or LLM calls.

## Stack
Next.js (App Router) + TypeScript strict · Tailwind (tokens) · shadcn-style components
on Radix · lucide-react · Recharts · @dnd-kit · Zustand (mock DB in localStorage) ·
react-hook-form + zod · date-fns · Tiptap · pnpm · ESLint + Prettier · Vitest.

## Commands
`pnpm dev` · `pnpm lint` · `pnpm typecheck` · `pnpm test` · `pnpm build`

## Rules
- **Theme:** every colour, radius, font, shadow lives in `src/styles/tokens.css`
  (mapped in `tailwind.config.ts`). Never hard-code a colour or font in a component.
  Platform colours (`--platform-*`) are for badges and chart series only.
- **Brand look:** three colours only: Ink #111014, Bone #F3EEE4, Signal Orange #E8492A.
  Dark = Ink base, light = Bone base. Orange is rare: experiment status, active item,
  one underline. Never small orange text on Bone. No gradients, glow or shadows on cards.
  Pillars are told apart by tag word (BUILD, BUSINESS, GROUND, MAKE, ROAM, THINK), never colour.
- **Fonts:** Space Grotesk (`font-sans`), Instrument Serif italic (`font-serif`, one
  reflect line), JetBrains Mono (`font-mono`, real numbers, dates, experiment tags only).
- **Logo:** there is none. "Adriot" in Space Grotesk Bold with the orange underline,
  only in `src/components/layout/logo.tsx` (also exports `Underline`).
- **The Log:** every idea and content piece links to a numbered experiment
  (`EXP 027 · GROUND · RUNNING`, `<ExperimentTag />`). Platform copy keeps the number.
  `src/lib/brand/lint.ts` checks copy against the do's and don'ts.
- **Data:** UI imports `repos` from `@/lib/data` (or hooks in `src/hooks/`) — never
  `src/mocks` directly. Every repo method is async. `DATA_SOURCE=mock` selects the mock.
  After writes, repos call `emitDataChange()` so hooks refetch.
- **Workspaces:** each workspace (Adriot = demo data, clients = start empty) is its own
  content OS with its own mock DB (`adriot-content-os:db[:id]`). Repos always read the
  active workspace. Sign-in is a browser-only mock (`src/lib/data/mock/session.ts`);
  `AuthGate` sends signed-out people to `/login` and no-workspace to `/workspaces`.
  Adriot-only UI (signature card, portfolio hero) checks `workspace.kind === 'demo'`.
- **Agents never publish or schedule.** Scheduling requires approval and is manual.
- **Secrets:** integration code is server-only (`import 'server-only'`); no tokens on the client.
- Server Components by default; `'use client'` only where needed. Files under ~300 lines.
- Numbers via `formatCompact()`, dates via `formatDate()` (Asia/Kolkata by default).
- List pages keep filters in URL query params (`useQueryParams`).
- Plain, short English copy. Default user and owner: Aditya. No other real names.

## Map
- `src/app/(app)/*` app routes with sidebar shell (`/log` = the Log); `src/app/(account)/{login,workspaces}`;
  `src/app/(public)/p` public portfolio of the open workspace.
- `src/components/{layout,ui,common,charts,content,ideas,log,brand,studio,calendar,analytics,agents,command,portfolio,settings,auth,workspaces}`
- `src/lib/data/` repository interfaces, mock implementation, change events.
- `src/lib/agents/registry.ts` the 8 agents. `src/lib/integrations/` stubs + README.
- `src/mocks/` deterministic seed generators (`brand-guide.ts` = Brand Brain, `creators.ts` = 80
  creators to study, `experiments.ts` = the Log). `src/types/` domain model.
- `src/lib/experiments.ts` tag, day count, rupee formatting.

## Open items (Aditya decides later)
Real accounts and per-workspace team access (needs the backend) · weekly targets and posting days (separate doc) · LinkedIn API vs aggregator ·
portfolio domain, contact email and social links · team member names · real
experiment numbers and scoreboards (seed values are examples).
