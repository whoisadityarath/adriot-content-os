# Adriot Content OS — front end

Web app where AI agents do most of the content work for the Adriot personal brand
(Instagram, YouTube, LinkedIn, X). Aditya is "mission controller": sets the brand,
films, approves drafts and schedules posts. Full brief: `ADRIOT_CONTENT_OS_SPEC.pdf` (v1).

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
- **Logo:** only `src/components/layout/logo.tsx`.
- **Data:** UI imports `repos` from `@/lib/data` (or hooks in `src/hooks/`) — never
  `src/mocks` directly. Every repo method is async. `DATA_SOURCE=mock` selects the mock.
  After writes, repos call `emitDataChange()` so hooks refetch.
- **Agents never publish or schedule.** Scheduling requires approval and is manual.
- **Secrets:** integration code is server-only (`import 'server-only'`); no tokens on the client.
- Server Components by default; `'use client'` only where needed. Files under ~300 lines.
- Numbers via `formatCompact()`, dates via `formatDate()` (Asia/Kolkata by default).
- List pages keep filters in URL query params (`useQueryParams`).
- Plain, short English copy. Default user and owner: Aditya. No other real names.

## Map
- `src/app/(app)/*` app routes with sidebar shell; `src/app/(public)/p` public portfolio.
- `src/components/{layout,ui,common,charts,content,ideas,brand,studio,calendar,analytics,agents,command,portfolio,settings}`
- `src/lib/data/` repository interfaces, mock implementation, change events.
- `src/lib/agents/registry.ts` the 8 agents. `src/lib/integrations/` stubs + README.
- `src/mocks/` deterministic seed generators. `src/types/` domain model.

## Open items (Aditya decides later)
Final branding · exact pillars, formats and editing style (Brand Brain is a
PLACEHOLDER) · weekly targets · LinkedIn API vs aggregator · portfolio domain.
