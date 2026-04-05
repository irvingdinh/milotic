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
- **OG Metadata**: Server-side HTML fetch with regex extraction of `og:title`, `og:description`, `og:image` meta tags. Falls back to `<title>` for title and `description` meta for description. 10s timeout, Mozilla user agent.
- **Authorization**: Whitelist of email addresses in `store.controller.ts`. Only whitelisted users can create feed items. Deletion is restricted to the author.

### Frontend

- **Page**: `apps/feeds/pages/feeds-page/` — card grid layout
  - Public: anyone can view the feed
  - Whitelisted authors see an inline creation form at the top
  - Cards show thumbnail (or diamond placeholder), title, TLDR (3-line clamp), author name, date
  - Cards link to the external source URL (opens in new tab)
  - Delete button visible to authors
  - Search and pagination
- **API**: `apps/feeds/lib/api.ts` — `fetchFeeds`, `createFeed`, `deleteFeed`, `fetchOgMetadata`
- **Types**: `apps/feeds/lib/types.ts` — `ApiFeedItem`, `ApiOgMetadata`

## Card Grid Layout

- 1 column on mobile
- 2 columns on tablet (`md:grid-cols-2`)
- 3 columns on desktop (`lg:grid-cols-3`)
- Each card: aspect-video thumbnail, title (2-line clamp), TLDR (3-line clamp), author + date footer

## Creation Flow

1. Author enters URL
2. Clicks "Fetch OG" to auto-populate title, TLDR, and thumbnail from the source page's OG tags
3. Edits any field as needed
4. Clicks "Post"

## Dependencies

No additional frontend dependencies. Backend uses native `fetch` for OG metadata retrieval.
