# Feed

A curated link blog. Whitelisted authors post links with TLDRs. Thumbnails are auto-fetched from the source's Open Graph metadata.

## Route

`/app/feeds`

## Architecture

### Backend

- **Entity**: `FeedEntity` — `id` (UUIDv7), `url`, `title`, `tldr` (text), `thumbnail_url` (varchar, nullable), `author_id` (FK to users), `created_at`, `updated_at`
- **Controllers**:
  - `GET /api/apps/feeds` — list all feed items (public, paginated, searchable by title)
  - `GET /api/apps/feeds/:id` — single feed item (public)
  - `POST /api/apps/feeds` — create feed item (authenticated + whitelisted email only)
  - `DELETE /api/apps/feeds/:id` — delete feed item (authenticated, owner only)
  - `GET /api/apps/feeds/og?url=...` — fetch Open Graph metadata from a URL (authenticated)
  - `POST /api/apps/feeds/ai-tldr` — AI-generate a TLDR summary from a URL (authenticated + whitelisted, 1 credit)
- **OG Metadata**: Server-side HTML fetch with regex extraction of `og:title`, `og:description`, `og:image` meta tags. Falls back to `<title>` for title and `description` meta for description. 10s timeout, Mozilla user agent.
- **AI TLDR**: Fetches the URL, strips HTML to plain text (removes scripts, styles, nav, header, footer), truncates to ~8000 chars, then sends to OpenRouterService (`google/gemini-2.0-flash-001`, temperature 0.3, max 256 tokens) with a summarization prompt. Returns a 2-3 sentence TLDR. Costs 1 credit. Non-streaming (collects full response since the output goes into a form field).
- **Authorization**: Whitelist of email addresses in `store.controller.ts` and `ai-tldr.controller.ts`. Only whitelisted users can create feed items or generate AI TLDRs. Deletion is restricted to the author.

### Frontend

- **Page**: `apps/feeds/pages/feeds-page/` — card grid layout
  - Public: anyone can view the feed
  - Whitelisted authors see an inline creation form at the top
  - Cards show thumbnail (or diamond placeholder), title, TLDR (3-line clamp), author name, date
  - Cards link to the external source URL (opens in new tab)
  - Delete button visible to authors
  - Search and pagination
- **API**: `apps/feeds/lib/api.ts` — `fetchFeeds`, `createFeed`, `deleteFeed`, `fetchOgMetadata`, `generateAiTldr`
- **Types**: `apps/feeds/lib/types.ts` — `ApiFeedItem`, `ApiOgMetadata`

## Welcome Page Section

The welcome page (`/`) displays the latest 6 feed items in a "Curated Feed" section below the Quick Access grid. This is section 3 from IDEA.md — "a daily.dev-style grid of links, articles, and videos."

- Fetches from the same `fetchFeeds` API (page 1, 60s stale time)
- Takes the first 6 items
- Shows "View all" link to `/app/feeds`
- Gracefully hidden when no feed items exist (no empty state — just doesn't render)
- Loading state shows 3 skeleton cards
- Wider max-width (`max-w-3xl`) than the command palette/quick access sections (`max-w-lg`) to accommodate the card grid
- Cards show: 2:1 aspect-ratio thumbnail (or News icon placeholder), title (2-line clamp), TLDR (2-line clamp), domain name (extracted from URL), date

## Card Grid Layout

### Feed Page (`/app/feeds`)

- 1 column on mobile
- 2 columns on tablet (`md:grid-cols-2`)
- 3 columns on desktop (`lg:grid-cols-3`)
- Each card: aspect-video thumbnail, title (2-line clamp), TLDR (3-line clamp), author + date footer

### Welcome Page (Curated Feed)

- 1 column on mobile
- 2 columns on tablet (`sm:grid-cols-2`)
- 3 columns on desktop (`lg:grid-cols-3`)
- Each card: 2:1 aspect-ratio thumbnail, title (2-line clamp), TLDR (2-line clamp), domain + date footer
- More compact than feed page cards (p-3 padding, tighter spacing)

## Creation Flow

1. Author enters URL
2. Clicks "Fetch OG" to auto-populate title, TLDR, and thumbnail from the source page's OG tags
3. Optionally clicks "AI Generate" next to the TLDR label — scrapes the page and generates a 2-3 sentence summary via OpenRouter (costs 1 credit)
4. Edits any field as needed
5. Clicks "Post"

## Dependencies

No additional frontend dependencies. Backend uses native `fetch` for OG metadata retrieval.
