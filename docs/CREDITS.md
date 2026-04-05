# Credits System

## Overview

Every authenticated user has a credit balance that gates usage of resource-consuming tools (primarily AI). Credits are visible in the sidebar footer, above the user info.

## How It Works

- **New users** start with 100 credits (admin users get 10,000)
- **Daily refill**: first API check of the day refills to 100 if balance is below 100 (UTC day boundary)
- **Fixed cost per action**: each tool has a static credit cost (defined when AI tools are added)
- **Admin override**: users with email `irvingdinh@gmail.com` are initialized with 10,000 credits

## Architecture

### Backend

**Entity**: `api/src/core/entities/credit.entity.ts`
- `id` (UUID, primary key)
- `user_id` (unique, FK to users)
- `balance` (integer, default 100)
- `last_refill_at` (datetime)
- `created_at`, `updated_at`

**Service**: `api/src/users/services/credit.service.ts`
- `getOrCreate(userId, email)` — lazily creates credit record on first access
- `getBalance(userId, email)` — returns balance with auto-refill check
- `consume(userId, email, amount)` — deducts credits, returns `{ success, balance }`

**Endpoints**:
- `GET /api/credits` — returns `{ data: { balance, last_refill_at } }` (requires auth)
- `GET /api/auth` — includes `credits` field in the user response

### Frontend

**Type**: `ApiUser.credits` (number) in `ui/src/apps/user/lib/types.ts`

**Display**: `AppSidebarFooterCredits` component in `ui/src/apps/core/components/app-layout/app-sidebar-footer-credits.tsx`
- Shows lightning bolt icon + credit count
- Visible only when authenticated
- Positioned above user info in sidebar footer

## Daily Refill Logic

Refill happens automatically on `getBalance()`:
1. Compare `last_refill_at` date with current UTC date
2. If it's a new day AND balance < 100, set balance to 100
3. Update `last_refill_at` to now

Admin users (10K initial balance) are NOT exempt from the 100-credit refill cap — this is intentional. Admin credits are set once at creation; daily refill treats them the same as regular users.

## Zero Credits State

When an authenticated user's balance reaches 0, the UI handles it proactively — no failed API calls needed.

**Sidebar footer**: Shows "0 credits · Refills at midnight UTC" (the refill time hint only appears at zero).

**All AI pages** (5 built-in presets + user-defined commands):
- Button text changes to "No credits" and is disabled
- A clean info message appears: "Your credits will refill to 100 at midnight UTC."
- `Cmd+Enter` shortcut is also blocked (handler returns early)
- The `noCredits` flag is derived from `!!user && user.credits <= 0`

This follows the IDEA.md principle: "At zero credits: a clean message with the reset time. No upsell, no pressure."

## Integration Points

The `CreditService` is exported from `UsersModule` and available to `AppsModule` controllers. Future AI tool controllers can inject it to check and consume credits before processing requests.

Pattern for consuming credits in a controller:
```typescript
const result = await this.creditService.consume(user.id, user.email, COST);
if (!result.success) {
  throw new ForbiddenException('Insufficient credits');
}
```
