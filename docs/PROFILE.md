# Profile Page

## Overview

User profile page at `/profile` (protected by `AuthGuard`). Shows user info and tabbed history of their content across Milotic apps.

## Layout

### Profile Header

- Large avatar (initials fallback, `size-16 rounded-xl`)
- Display name, email
- "Member since {month} {year}" + credit balance with energy icon

### Tabbed History

Three tabs with item counts:

1. **Pastes** — links to `/app/pastes/:id`, shows title, badges (Encrypted, Burns, Expires), date
2. **URLs** — shows slug (`/r/{slug}`), original URL with link icon, date
3. **AI Commands** — links to `/app/ai/commands/:id`, shows emoji icon, name, system prompt preview, date

Each tab shows "No {items} yet." when empty. Uses existing API endpoints (`fetchPastes`, `fetchUrls`, `fetchAiCommands`).

## Access

- Accessible from sidebar footer user dropdown (Profile menu item)
- Route: `/profile` with `AuthGuard` — redirects unauthenticated users
- Breadcrumb: irv.sh > Profile

## Architecture

- Reuses existing API clients — no new backend endpoints needed
- Queries run with `enabled: !!user` to prevent unauthenticated requests
- Tab state managed with simple `useState<Tab>`
- `TabContent` helper component handles loading/empty/list rendering

## Files

- `ui/src/apps/user/pages/profile-edit-page/profile-edit-page.tsx` — main page component
