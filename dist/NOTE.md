# NOTE.md

Use this as your fully autonomously working note.

## Human Steering

Please help addressing these following tasks, when you're done, just remove them completely, do not leave it here. The note inside the sessions section is enough. (But keep this instruction, just remove the item)

* Considering restructure both the ui structure to suite with the modular development. Top level is always dedicated for the 3rd (shadcn/ui, theme-provider, router, etc.), all other shared should be inside `src/apps/core`, user and auth should be inside `src/apps/user`, each of the module should be self-packaged, contains all its types, lib, api definition, pages, components, etc.
* Find a possible way to help you login into the application to actually test the implemenation with playwright-cli, this is blocked for a while and need to be addressed soon.
* Using the playwright-cli and the frontend design skill to audit everything and make the screens mobile friendly, improve the UX
* {Placeholder for the next item}

## Note for the next session

The iOS zoom fix and mobile UX improvements are deployed. All form inputs now use `text-base md:text-sm` pattern to prevent iOS Safari from zooming on focus. The pastes and URLs pages stack their form controls vertically on mobile for better touch targets. The mobile UX audit item in Human Steering can likely be removed once you've verified on a real device — the remaining items (UI restructure, playwright login) are still open.

## Sessions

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
