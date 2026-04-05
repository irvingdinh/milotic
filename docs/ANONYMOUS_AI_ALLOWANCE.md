# Anonymous AI Allowance

Anonymous (unauthenticated) users get 5 free AI uses per session. This lets first-time visitors experience AI tools without creating an account.

## How it works

- Each anonymous visitor gets a session cookie (`milotic_anon`, httpOnly, 24h TTL)
- The session tracks usage count in-memory on the backend
- All 5 built-in AI presets are available: Quick Ask, Improve Writing, Grammar Check, Translation, Synonym/Acronym
- User-defined AI commands still require authentication (they're per-user by nature)
- When all 5 tries are used, a gentle nudge to sign in for 100 daily credits

## Backend

### AnonymousUsageService

Located in `api/src/core/services/anonymous-usage.service.ts`. Registered in `CoreModule` so it's available to all controllers.

- `resolveSessionId(req, res)` — reads or creates the session cookie
- `consume(sessionId)` — deducts one use, returns `{ success, remaining }`
- `getRemaining(sessionId)` — returns `{ remaining, total }`
- In-memory `Map<sessionId, { count, createdAt }>` with hourly cleanup of expired sessions

### API Endpoint

`GET /api/anonymous-usage` — returns remaining uses for the current session.

```json
{ "data": { "remaining": 3, "total": 5 } }
```

### AI Controller Changes

Each of the 5 AI controllers now branches on auth state:
- **Authenticated user**: deducts credits via `CreditService.consume()` (unchanged)
- **Anonymous user**: deducts from session allowance via `AnonymousUsageService.consume()`
- Returns 402 with "Free tries exhausted. Sign in for 100 daily credits." when exhausted

## Frontend

### useAnonymousUsage hook

Located in `ui/src/apps/ai/lib/use-anonymous-usage.ts`. Fetches anonymous usage only when user is not authenticated.

### Button behavior

- **Authenticated**: "Ask · 1 credit" (unchanged)
- **Anonymous + remaining > 0**: "Ask · free"
- **Anonymous + exhausted**: "Sign in to ask" (triggers login dialog)

### Sidebar footer

- **Authenticated**: shows credit balance (unchanged)
- **Anonymous**: shows "X/5 free AI tries" with sparkles icon
