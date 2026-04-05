# Sharing

## Overview

Paste detail pages and URL result cards have a **Share** dropdown button that lets users quickly share links via:

- **Copy link** — copies the URL to clipboard with "Copied!" feedback
- **Share on X** — opens the X/Twitter share intent with the URL (and title if available)
- **More...** — triggers the native Web Share API (only shown when `navigator.share` is available — primarily mobile browsers)

## Component

`ShareButton` lives at `ui/src/components/share-button.tsx`.

```tsx
<ShareButton url="https://irv.sh/r/abc123" title="My Paste" />
```

**Props:**
- `url` (required) — the URL to share
- `title` (optional) — title text passed to X share intent and Web Share API

Uses the existing `DropdownMenu` primitive from shadcn/Radix.

## Integration Points

### Paste Detail Page (`/app/pastes/:id`)

Share button appears in the header next to the existing "Copy" (body text) button.

- **Share URL**: uses the paste's short URL (`irv.sh/r/{slug}`) if available, otherwise falls back to the page URL (`irv.sh/app/pastes/{id}`).
- The existing "Copy" button copies the paste **body text**. The Share button shares the **link**.

### URL Result Card

After shortening a URL, the result card shows both "Copy" and "Share" buttons. Share URL is the shortened URL (`irv.sh/r/{slug}`).

### URL History List (authenticated)

Each URL in the "Your URLs" list has a Share button next to the date. Share URL is `irv.sh/r/{slug}`.

## Bug Fix: Paste Page Re-render Loop

The paste detail page had a latent bug where `usePageBreadcrumb()` was called with a new array reference on every render. This caused a "Maximum update depth exceeded" error when any dropdown opened on the page (the dropdown's portal triggered a re-render cascade). Fixed by wrapping the breadcrumb array in `useMemo()`.

**Root cause:** `usePageBreadcrumb` uses the array as a `useEffect` dependency. A new array reference every render re-triggers the effect, which sets context state, which re-renders, creating an infinite loop. The fix stabilizes the reference with `useMemo`.
