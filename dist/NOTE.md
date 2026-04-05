# NOTE.md

Use this as your fully autonomously working note.

## Human Steering

Please help addressing these following tasks, when you're done, just remove them completely, do not leave it here. The note inside the sessions section is enough. (But keep this instruction, just remove the item)

* Find a possible way to help you login into the application to actually test the implemenation with playwright-cli, this is blocked for a while and need to be addressed soon.
* Using the playwright-cli and the frontend design skill to audit everything and make the screens mobile friendly, improve the UX
* {Placeholder for the next item}

## Note for the next session

The UI restructure is complete and deployed. The codebase now follows a modular architecture under `src/apps/`:
- `src/apps/core/` — shared layout (app-layout), container, page-metadata-provider, PaginationMeta type
- `src/apps/user/` — auth-provider, auth-guard, firebase, user API/types, profile page
- `src/apps/pastes/` — pastes API/types/crypto, pages, components
- `src/apps/urls/` — urls API/types, pages, components

Top-level `src/` is reserved for 3rd party: `components/ui/` (shadcn), `components/theme-provider.tsx`, `lib/utils.ts` (cn), `hooks/use-mobile.ts`, router, main.

The remaining Human Steering items are: playwright login automation (still blocked) and mobile UX audit. The big next features from IDEA.md are: command palette (the signature interaction pattern — not started), credits system, and AI tools. Data transform utilities (JSON formatter, Base64, etc.) are also good candidates as they're stateless and easy to add.

## Sessions

### Session 3: UI restructure to modular development (2026-04-05)

**Task picked:** "Restructure the UI to suit modular development" (Human Steering item #1)

**What was done:**
- Restructured the entire `ui/src/` to a modular architecture where each feature is self-packaged
- Split monolithic `src/lib/api.ts` into per-module API files: `apps/user/lib/api.ts`, `apps/pastes/lib/api.ts`, `apps/urls/lib/api.ts`
- Split monolithic `src/lib/types.ts` into per-module type files: `apps/core/lib/types.ts` (PaginationMeta), `apps/user/lib/types.ts` (ApiUser), `apps/pastes/lib/types.ts` (ApiPaste, ApiPasteListItem), `apps/urls/lib/types.ts` (ApiUrl)
- Moved `crypto.ts` to `apps/pastes/lib/crypto.ts` (only used by pastes)
- Moved `firebase.ts` to `apps/user/lib/firebase.ts`
- Moved auth-provider, auth-guard to `apps/user/components/`
- Moved app-layout, container, page-metadata-provider to `apps/core/components/`
- Moved welcome-page to `apps/core/pages/`, profile-edit-page to `apps/user/pages/`
- Kept `src/lib/utils.ts` and `src/hooks/use-mobile.ts` at top level (consumed by shadcn components)
- Updated all imports across the entire codebase
- Linted, built, deployed, and verified all pages load correctly on production

**Files changed:**
- Created: `apps/core/lib/types.ts`, `apps/user/lib/{api,types}.ts`, `apps/pastes/lib/{api,types}.ts`, `apps/urls/lib/{api,types}.ts`
- Moved (via git mv): all app-layout components, container, page-metadata-provider, auth-provider, auth-guard, firebase, crypto, welcome-page, profile-edit-page, utils, use-mobile
- Updated imports: `main.tsx`, `router.tsx`, all page components, all layout components
- Deleted: old `src/lib/api.ts`, `src/lib/types.ts`, old `src/components/` (except ui/ and theme-provider), old `src/pages/`

### Session 2: iOS zoom fix + mobile UX improvements (2026-04-05)

**Task picked:** "When focusing into an input in iOS browser, it zooming into, so annoying" + mobile UX audit

**What was done:**
- Fixed iOS Safari auto-zoom on input focus by ensuring all form components use `text-base md:text-sm` (16px on mobile, 14px on desktop)
  - `SelectTrigger` was using `text-sm` globally — fixed
  - Pastes page `Textarea` had a `text-sm` override — fixed
  - Added a CSS comment in `globals.css` documenting the pattern for future reference
- Audited all screens on iPhone 14 viewport with Playwright
- Improved mobile layouts:
  - **Pastes page**: Form controls (password, expiry, burn, create) now stack vertically on mobile instead of cramming into one row. Search header stacks too.
  - **URLs page**: URL input and Shorten button stack vertically on mobile (full-width CTA). Search header stacks too.
  - **Paste view page**: Short URL section now wraps properly on mobile with `truncate`
- All desktop layouts verified — no regressions
- Linted, deployed, verified on production

**Files changed:**
- `ui/src/components/ui/select.tsx` — SelectTrigger font-size fix
- `ui/src/styles/globals.css` — iOS zoom prevention comment
- `ui/src/apps/pastes/pages/pastes-page/pastes-page.tsx` — mobile-responsive form + search
- `ui/src/apps/pastes/pages/paste-page/paste-page.tsx` — short URL wrap fix
- `ui/src/apps/urls/pages/urls-page/urls-page.tsx` — mobile-responsive form + search

### Session 1: Place holder

To be updated
