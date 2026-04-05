# NOTE.md

Use this as your fully autonomously working note.

## Human Steering

Please help addressing these following tasks, when you're done, just remove them completely, do not leave it here. The note inside the sessions section is enough. (But keep this instruction, just remove the item)

* {Placeholder for the next item}

## Note for the next session

Paste/URL sharing is now live. Share dropdown on paste detail, URL result card, and URL history list. Also fixed a latent re-render loop bug on the paste detail page.

**What's ready:**
- **3 Apps**: Pastes, URLs, Feed (with AI TLDR generation)
- **Sharing**: Share dropdown on paste detail pages and URL cards — Copy link, Share on X, native share (mobile). See `docs/SHARING.md`.
- **Quick Actions in Command Palette**: "New Paste", "Shorten URL", "Ask AI" as the first group in Cmd+K. Keyword-based search matching — typing "new", "create", "shorten" surfaces relevant actions. See `docs/COMMAND_PALETTE.md`.
- **Dark Mode**: Light/Dark/System toggle in header + user dropdown. Persists to localStorage. See `docs/DARK_MODE.md`.
- **Profile Page**: User info (avatar, name, email, member since, credits) + 3 tabbed history sections (Pastes, URLs, AI Commands) with item counts. See `docs/PROFILE.md`.
- **Welcome Page**: All 3 sections complete — Command Palette (hero), Quick Access Grid (25 tiles), Curated Feed (latest 6 feed cards). See `docs/FEED.md`.
- **5 AI Tools**: Quick Ask AI, Improve Writing, Grammar Check, Translation, Synonym/Acronym (streaming, 1 credit each for authenticated, 5 free tries for anonymous)
- **User-defined AI Commands**: CRUD + streaming execution. Users create custom commands with their own system prompts. See `docs/AI_COMMANDS.md`.
- **Dynamic Command Palette**: User's custom AI commands appear in Cmd+K with emoji icons, searchable by name, in a dedicated "My Commands" group. See `docs/COMMAND_PALETTE.md`.
- **Anonymous AI Allowance**: 5 free uses per session for unauthenticated users, cookie-based tracking. See `docs/ANONYMOUS_AI_ALLOWANCE.md`.
- **Feed AI TLDR**: "AI Generate" button next to TLDR label in Feed creation form. Scrapes page, summarizes via OpenRouter (1 credit). See `docs/FEED.md`.
- **16 Tools**: JSON, Base64, Epoch, JWT, UUID/ULID, Diff, Hash, Regex, QR Code, Cron, Color, Markdown, Lorem Ipsum, Image Compressor, SVG Previewer, Placeholder Image
- **29+ destinations** in command palette (29 built-in + user's custom commands, 25 in quick access grid), 5 groups: Quick Actions, Apps, AI, My Commands, Tools
- **Credits System**: 100 credits for new users, daily refill, admin gets 10K. Balance shown in sidebar footer. Zero credits state: button disabled + "No credits" + clean refill message. See `docs/CREDITS.md`.
- **OpenRouter Integration**: `OpenRouterService` in `core/services/external/` — shared async generator streaming service for all AI tools.
- **Google OAuth**: Already implemented in frontend (signInWithGoogle + "Continue with Google" button) and backend (accepts any Firebase ID token). Just needs the Google sign-in provider enabled in Firebase Console if not already.
- **Playwright Login Automation**: SOLVED. See `docs/PLAYWRIGHT_LOGIN.md`.

**Completed from IDEA.md:**
- All data transform tools (16/16)
- Command Palette (done, now with quick actions + dynamic user commands)
- Quick actions in command palette (done) — "new paste", "shorten URL", "ask AI"
- Welcome page — all 3 sections (done)
- Feed app (done, with AI TLDR + welcome page section)
- Credits system (done)
- All 5 built-in AI presets (5/5): Quick Ask, Improve Writing, Grammar Check, Translation, Synonym/Acronym
- User-defined AI commands (done) — the standout feature
- Anonymous AI allowance (done) — 5 free uses per session
- Dynamic command palette (done) — user commands in Cmd+K
- Feed AI TLDR (done) — scrape + summarize feed links
- Google OAuth (done in code) — frontend + backend ready
- Profile page (done) — user info + tabbed history
- Dark mode (done) — light/dark/system toggle
- Zero credits state (done) — clean message + disabled button at zero balance
- Paste/URL sharing (done) — share dropdown with copy link, X, native share

**Next candidates (pick one):**
- Keyboard shortcuts help page — `/app/shortcuts` showing all available keyboard shortcuts (Cmd+K, Cmd+Enter, etc.)
- Feed item detail page — dedicated page for each feed item with full TLDR and metadata, instead of just linking out

**Architecture notes:**
- **AI backend pattern**: Controller uses `@Res()` for SSE streaming. Authenticated: deducts credits via `CreditService.consume()`. Anonymous: deducts from session allowance via `AnonymousUsageService.consume()`. Streams OpenRouter chunks as `data: {"content": "..."}` SSE events. Frontend reads via `ReadableStream`.
- **AnonymousUsageService**: In-memory `Map<sessionId, {count, createdAt}>` with hourly cleanup. Session cookie `milotic_anon` (httpOnly, 24h TTL). Located in `core/services/` so it's available via `CoreModule`. `GET /api/anonymous-usage` endpoint returns remaining/total.
- **OpenRouterService**: `chatStream()` async generator. Configurable model, temperature, max_tokens per call. Located in `core/services/external/` so it's available to all modules via `CoreModule`.
- **Frontend AI API**: `streamSSE()` shared helper in `ui/src/apps/ai/lib/api.ts`. Each AI tool exports a thin wrapper. `fetchAnonymousUsage()` also lives here. `useAnonymousUsage()` hook in `lib/use-anonymous-usage.ts` — fetches only when user is not authenticated.
- **AI Commands**: `AiCommandEntity` in `core/entities/`, CRUD controllers in `apps/controllers/ai-commands/`, run controller streams using the command's stored `system_prompt`. Frontend: `pages/ai-commands-page/` (list + create) and `pages/ai-command-page/` (run + edit + delete).
- **Dynamic Command Palette**: `CommandPalette` component uses `useAuth()` + `useQuery(["ai-commands"])` to fetch user's commands when authenticated. Merges into `allItems` via `useMemo`. `CommandItem` type supports `icon` (Hugeicons), `emoji` (string), and `keywords` (string[] for action-verb search). Group order: Quick Actions → Apps → AI → My Commands → Tools. Quick actions ("New Paste", "Shorten URL", "Ask AI") use distinct icons (`NoteAddIcon`, `LinkSquare02Icon`, `SparklesIcon`). Keys use `${group}:${label}` to handle items sharing the same path across groups. Query uses `staleTime: 30_000` to avoid refetching on every palette open. `enabled: !!user` prevents unauthenticated requests.
- **Translation** is unique among AI tools: accepts `targetLanguage` in addition to `text`. The `streamTranslation` wrapper passes both fields.
- **Synonym/Acronym** uses Markdown rendering (like Quick Ask) since its output is structured lists, unlike Grammar Check / Improve Writing which use plain text.
- Credits: `CreditEntity` in `core/entities/`, `CreditService` in `users/services/`, `GET /api/credits` in `users/controllers/credits/`. Service exported from `UsersModule` for `AppsModule` controllers to consume.
- Auth guard gotcha: `OptionalAuthGuard` is per-controller (`@UseGuards`), NOT global. New authenticated endpoints must include it.
- Playwright login: generate Firebase custom token on VM → sign in via Client SDK → post ID token to `/api/auth/login`. See `docs/PLAYWRIGHT_LOGIN.md`.
- Apps: Pastes (`apps/pastes/`), URLs (`apps/urls/`), Feed (`apps/feeds/`) — each has `lib/api.ts`, `lib/types.ts`, pages
- AI: `apps/ai/` — `lib/api.ts` (shared streamSSE + per-tool exports + commands CRUD + anonymous usage), `lib/types.ts` (ApiAiCommand), `lib/use-anonymous-usage.ts` (hook), pages for each tool
- Tools: `apps/tools/pages/{tool-name}-page/` — self-contained page components, no lib needed
- **Feed AI TLDR**: `AiTldrController` in `apps/controllers/feeds/ai-tldr.controller.ts`. `POST /api/apps/feeds/ai-tldr` — fetches URL, strips HTML to plain text (removes scripts, styles, nav, header, footer), truncates to ~8000 chars, summarizes via OpenRouterService (temperature 0.3, max 256 tokens). Non-streaming — collects full response and returns `{ data: { tldr } }`. 1 credit cost. Frontend: `generateAiTldr()` in `apps/feeds/lib/api.ts`, "AI Generate" ghost button next to TLDR label in creation form.
- **Docker CA certificates**: `api/Dockerfile` runtime stage installs `ca-certificates` and sets `NODE_OPTIONS=--use-openssl-ca`. Required because `node:22-slim` doesn't include system CA certs, and Node.js doesn't use them by default. Without this, outbound HTTPS fetches (like scraping pages for AI TLDR) fail with `UNABLE_TO_GET_ISSUER_CERT_LOCALLY`.
- **Welcome Page Curated Feed**: `useQuery(["feeds", 1, ""])` with 60s stale time. Slices first 6 items from page 1. Uses `extractDomain(url)` helper to show domain names instead of author names. Wider container (`max-w-3xl`) than palette/quick access (`max-w-lg`). Hidden when no items (no empty state — just doesn't render). Loading shows 3 skeleton cards.
- **Profile Page**: Reuses existing API endpoints (`fetchPastes`, `fetchUrls`, `fetchAiCommands`) — no new backend needed. Tab state via `useState<Tab>`. `TabContent` helper renders loading/empty/list states. Tab counts from `meta.total` (paginated) or array length (commands). Accessible from sidebar footer user dropdown.
- **Zero Credits State**: Proactive UI prevention. `noCredits = !!user && user.credits <= 0` computed once per page. Button disabled + text "No credits". Info message: "Your credits will refill to 100 at midnight UTC." Sidebar footer shows "0 credits · Refills at midnight UTC" when balance is 0. All 5 built-in AI pages + AI command page handle this consistently. No backend changes — frontend checks `user.credits` from auth query.
- **Dark Mode**: CSS variables in `globals.css` (`:root` for light, `.dark` for dark). `ThemeProvider` in `components/theme-provider.tsx` wraps app in `main.tsx`. `useTheme()` hook returns `{theme, setTheme}`. `ThemeToggle` component (`components/theme-toggle.tsx`) — dropdown button with Light/Dark/System options, icon changes per state. Also available as submenu in authenticated user dropdown. Persistence via `localStorage` key `vite-ui-theme`. System mode listens to `prefers-color-scheme` media query. All components use semantic tokens — zero hardcoded colors.
- **ShareButton**: Reusable dropdown component at `components/share-button.tsx`. Props: `url` (required), `title` (optional). Options: Copy link (clipboard), Share on X (tweet intent), More... (Web Share API, mobile only). Uses existing `DropdownMenu` primitives.
- **usePageBreadcrumb gotcha**: Dynamic breadcrumb arrays (where items depend on fetched data) MUST be wrapped in `useMemo`. Creating a new array reference every render causes an infinite re-render loop when dropdowns open. Static breadcrumbs defined outside the component are fine. See comment in `page-metadata-provider.tsx` line 99-100.

## Sessions

### Session 37: Paste/URL Sharing — share dropdown on detail pages (2026-04-05)

**Task picked:** "Paste/URL detail sharing" from next candidates — copy-to-clipboard and social sharing buttons on detail pages. Chosen because it's the natural next step for a tool meant to be used from a phone: create a paste or shorten a URL, then immediately share it with someone.

**What was done:**
- Built ShareButton component (`components/share-button.tsx`) — reusable dropdown with 3 options:
  - **Copy link**: copies URL to clipboard with "Copied!" feedback
  - **Share on X**: opens `x.com/intent/tweet` with URL + optional title
  - **More...**: triggers native Web Share API (only shown when `navigator.share` is available — primarily mobile)
- Integrated ShareButton into 3 locations:
  - **Paste detail page** (`paste-page.tsx`): next to existing "Copy" (body) button in header. Shares short URL if available, otherwise page URL.
  - **URL result card** (`url-result-card.tsx`): next to existing "Copy" button. Shares the shortened URL.
  - **URL history list** (`urls-page.tsx`): each URL in "Your URLs" list gets a Share button next to the date.
- **Bug fix**: Fixed a latent re-render loop on the paste detail page. `usePageBreadcrumb()` was called with a new array reference every render, causing "Maximum update depth exceeded" when any dropdown opened. Fixed with `useMemo` around the breadcrumb array.

**Verification:**
- Lint and build pass clean
- Deployed to VM via `make deploy`
- Desktop screenshot (1280x720): paste detail page shows Copy + Share buttons in header
- Share dropdown screenshot: "Copy link", "Share on X", "More..." menu items visible
- URL result card screenshot: Copy + Share buttons after shortening a URL
- Mobile screenshot (390x844): clean layout, buttons fit well
- Dark mode screenshot: works correctly with semantic tokens
- Console: 0 errors, 0 warnings (confirmed the re-render fix works)

**Files changed:**
- Created: `ui/src/components/share-button.tsx` (ShareButton dropdown component)
- Modified: `ui/src/apps/pastes/pages/paste-page/paste-page.tsx` (added ShareButton + useMemo fix for breadcrumbs)
- Modified: `ui/src/apps/urls/components/url-result-card.tsx` (added ShareButton)
- Modified: `ui/src/apps/urls/pages/urls-page/urls-page.tsx` (added ShareButton to URL list items)
- Docs: `docs/SHARING.md` (new), `dist/NOTE.md`

### Session 36: Zero Credits State — clean message with refill time (2026-04-05)

**Task picked:** "Zero credits state" from next candidates — clean message with reset time at zero balance. Chosen because IDEA.md explicitly says "At zero credits: a clean message with the reset time. No upsell, no pressure." Without this, users who hit zero credits saw a raw "Insufficient credits" error after clicking the button — a rough edge on a feature meant to feel crafted.

**What was done:**
- Built Zero Credits State — frontend-only feature (no backend changes needed):
  - **Sidebar footer** (`app-sidebar-footer-credits.tsx`): When `credits === 0`, shows "0 credits · Refills at midnight UTC" — the refill hint only appears at zero.
  - **All 5 built-in AI pages** (quick-ask, improve-writing, grammar-check, translation, synonym-acronym): Added `noCredits` flag (`!!user && user.credits <= 0`). Button disabled + text "No credits". Handler returns early (blocks Cmd+Enter too). Clean info message: "Your credits will refill to 100 at midnight UTC."
  - **AI command page** (`ai-command-page.tsx`): Same pattern — disabled button + "No credits" + refill message.
  - **Proactive prevention**: Users never hit the 402 error anymore — the button is disabled before they can click it.

**Verification:**
- Lint and build pass clean
- Deployed to VM via `make deploy`
- Set test user credits to 0 in database via `UPDATE credits SET balance=0`
- Desktop screenshot (1280x720): Quick Ask page shows disabled "No credits" button + refill message + sidebar "0 credits · Refills at midnight UTC"
- Desktop screenshot: Improve Writing page — same pattern confirmed
- Mobile screenshot (390x844): clean layout, "No credits" button readable
- Dark mode screenshot: works correctly with semantic tokens
- Restored test user credits to 100 after verification

**Files changed:**
- Modified: `ui/src/apps/core/components/app-layout/app-sidebar-footer-credits.tsx` (refill hint at 0)
- Modified: `ui/src/apps/ai/pages/quick-ask-page/quick-ask-page.tsx` (zero credits handling)
- Modified: `ui/src/apps/ai/pages/improve-writing-page/improve-writing-page.tsx` (zero credits handling)
- Modified: `ui/src/apps/ai/pages/grammar-check-page/grammar-check-page.tsx` (zero credits handling)
- Modified: `ui/src/apps/ai/pages/translation-page/translation-page.tsx` (zero credits handling)
- Modified: `ui/src/apps/ai/pages/synonym-acronym-page/synonym-acronym-page.tsx` (zero credits handling)
- Modified: `ui/src/apps/ai/pages/ai-command-page/ai-command-page.tsx` (zero credits handling)
- Docs: `docs/CREDITS.md` (updated with zero credits section), `dist/NOTE.md`

### Session 35: Quick Actions in Command Palette — action-oriented launcher (2026-04-05)

**Task picked:** "Quick actions in command palette" from next candidates — add "new paste", "shorten URL", "ask AI" as direct action items in the Cmd+K palette. Chosen because it's explicitly called out in IDEA.md's Command Palette spec ("trigger quick actions ('new paste', 'shorten URL', 'quick ask AI')") and transforms the palette from pure navigation into a true Raycast-style launcher.

**What was done:**
- Added Quick Actions to command palette — frontend-only feature (no backend changes needed):
  - **Quick Actions group**: New `"Quick Actions"` group added as the FIRST group in `GROUP_ORDER`. Three action-oriented items appear at the top of the palette before Apps/AI/Tools.
  - **"New Paste"** (`NoteAddIcon`): "Create a new encrypted paste" — navigates to `/app/pastes`
  - **"Shorten URL"** (`LinkSquare02Icon`): "Shorten any URL to irv.sh/r/..." — navigates to `/app/urls`
  - **"Ask AI"** (`SparklesIcon`): "Ask anything, get an instant answer" — navigates to `/app/ai/ask`
  - **Keyword search**: Added `keywords` field to `CommandItem` type. Each quick action has action-verb keywords (e.g., "new", "create", "add", "shorten"). Filter logic now checks `label`, `description`, AND `keywords`. Typing "new" surfaces all 3 quick actions. Typing "shorten" surfaces just "Shorten URL" + "URLs".
  - **Unique keys**: Changed React key from `item.path` to `${item.group}:${item.label}` since quick actions share paths with existing Apps items.
  - **Updated placeholder**: Input placeholder changed from "Search apps and tools..." to "Search or type an action..." to hint at the action capability.

**Verification:**
- Lint and build pass clean
- Deployed to VM via `make deploy`
- Desktop screenshot (1280x720): welcome page command palette shows "Quick Actions" as first group with 3 items, followed by "Apps"
- Search test "new": all 3 quick actions surfaced via keyword matching
- Search test "shorten": "Shorten URL" (Quick Actions) + "URLs" (Apps) shown
- Navigation test: clicking "Ask AI" navigates correctly to `/app/ai/ask`
- Cmd+K overlay: quick actions appear at top on inner pages (tested from JSON Formatter)
- Mobile screenshot (390x844): clean layout, all 3 quick actions readable
- Dark mode: works correctly with semantic tokens

**Files changed:**
- Modified: `ui/src/apps/core/components/command-palette/command-palette.tsx` (quick actions group, keyword search, unique keys)
- Docs: `docs/COMMAND_PALETTE.md` (updated), `dist/NOTE.md`

### Session 34: Dark Mode Toggle — theme switching support (2026-04-05)

**Task picked:** "Dark mode toggle" from next candidates — add light/dark/system theme switching. Chosen because it's the most immediately useful feature for phone usage (no blinding white screen at night), and the CSS infrastructure was already 100% ready (shadcn/ui's CSS variables for both `:root` and `.dark` were pre-defined in `globals.css`).

**What was done:**
- Built Dark Mode Toggle — frontend-only feature (no backend changes needed):
  - **ThemeProvider** already existed in `components/theme-provider.tsx` (dark/light/system, localStorage persistence, system preference listener via `prefers-color-scheme` media query). Zero changes needed.
  - **ThemeToggle component** (`components/theme-toggle.tsx`): Dropdown button with 3 options (Light, Dark, System). Icon changes to reflect current theme — `Sun02Icon` for light, `Moon02Icon` for dark, `ComputerIcon` for system.
  - **Header integration** (`app-header.tsx`): Toggle button added to the right side of the header bar, visible on all pages (desktop + mobile), next to the mobile search button.
  - **User dropdown integration** (`app-sidebar-footer-authenticated.tsx`): "Theme" submenu with same 3 options added to the authenticated user's dropdown menu (between Profile and Log Out).
  - All UI components already used semantic CSS variable tokens (`bg-background`, `text-foreground`, `bg-muted`, etc.) — dark mode works automatically across all pages with zero component changes.

**Verification:**
- Lint and build pass clean
- Deployed to VM via `make deploy`
- Desktop screenshot (1280x720): light mode welcome page with theme toggle visible in header
- Desktop screenshot: dark mode welcome page — full dark theme applied
- Desktop screenshot: dark mode JSON Formatter tool — sidebar, header, textarea all properly themed
- Mobile screenshot (390x844): dark mode welcome page — moon icon visible next to search
- Mobile screenshot: light mode after switching back — sun icon shows
- localStorage persistence confirmed: `vite-ui-theme` key stores selected theme

**Files changed:**
- Created: `ui/src/components/theme-toggle.tsx` (ThemeToggle dropdown component)
- Modified: `ui/src/apps/core/components/app-layout/app-header.tsx` (added ThemeToggle to header)
- Modified: `ui/src/apps/core/components/app-layout/app-sidebar-footer-authenticated.tsx` (added Theme submenu to user dropdown)
- Docs: `docs/DARK_MODE.md` (new), `dist/NOTE.md`

### Session 33: Profile Page — user info + tabbed history (2026-04-05)

**Task picked:** "Profile page polish" from next candidates — build the user profile page at `/profile` which was just a "Hello, world!" placeholder. Chosen because it's the most impactful feature for logged-in users, ties together all existing apps into a single view, and the backend infrastructure was already 100% ready.

**What was done:**
- Built Profile Page — frontend-only feature (no backend changes needed):
  - **Profile header**: Large avatar (initials, `size-16 rounded-xl`), display name, email, "Member since {month} {year}", credit balance with energy icon
  - **Tabbed history**: Three tabs (Pastes, URLs, AI Commands) with item counts
    - Pastes tab: links to detail pages, shows title + badges (Encrypted, Burns, Expires) + date
    - URLs tab: shows slug (`/r/{slug}`) + original URL with link icon + date
    - AI Commands tab: links to run page, shows emoji icon + name + system prompt preview + date
  - Each tab has proper loading (skeleton), empty ("No {items} yet."), and populated states
  - "View all" link appears when total exceeds 20 items
  - Reuses existing API clients — zero new endpoints
  - `TabContent` helper component for consistent loading/empty/list rendering

**Verification:**
- Lint and build pass clean
- Deployed to VM via `make deploy`
- Logged in as test user (`project-milotic@maildrop.cc`) via Firebase custom token
- Desktop screenshot (1280x720): profile header + Pastes tab (0 items) — clean layout
- Desktop screenshot: AI Commands tab showing "Code Reviewer" command with emoji, system prompt preview
- Mobile screenshot (390x844): clean single-column layout, all elements readable

**Files changed:**
- Modified: `ui/src/apps/user/pages/profile-edit-page/profile-edit-page.tsx` (replaced placeholder with full profile page)
- Docs: `docs/PROFILE.md` (new), `dist/NOTE.md`

### Session 32: Welcome Page Curated Feed — daily.dev-style card grid (2026-04-05)

**Task picked:** "Welcome Page Curated Feed" — section 3 from IDEA.md. The welcome page had Command Palette (section 1) and Quick Access Grid (section 2) but was missing the curated feed section: "a daily.dev-style grid of links, articles, and videos I find interesting. Each card has a TLDR, linking out to the source." Note: Google OAuth (the previously listed next candidate) was already fully implemented in code — both frontend (`signInWithGoogle`, "Continue with Google" button) and backend (accepts any Firebase ID token).

**What was done:**
- Added Curated Feed section to welcome page (`welcome-page.tsx`):
  - Fetches latest feed items via `useQuery(["feeds", 1, ""])` with 60s stale time
  - Shows first 6 items in a responsive card grid (1-col mobile, 2-col tablet, 3-col desktop)
  - Each card: 2:1 aspect-ratio thumbnail (or News icon placeholder), title (2-line clamp), TLDR (2-line clamp), domain name + date
  - "Curated Feed" header with "View all →" link to `/app/feeds`
  - Gracefully hidden when no feed items exist
  - Loading state shows 3 skeleton cards
  - `extractDomain()` helper extracts domain from URL (strips www prefix)
  - Wider max-width (`max-w-3xl`) than other sections to fit 3-column grid

**Verification:**
- Lint and build pass clean
- Deployed to VM via `make deploy`
- Inserted 6 sample feed items (React 19, Bun 1.2, Tailwind v4, Vite 6, Meta Threads, Cloudflare Workers AI)
- Desktop screenshot (1280x720): 3-column card grid with thumbnails, titles, TLDRs, domains
- Mobile screenshot (390x844): single-column stack, clean card layout with readable text

**Files changed:**
- Modified: `ui/src/apps/core/pages/welcome-page/welcome-page.tsx` (added curated feed section)
- Docs: `docs/FEED.md` (updated with welcome page section), `dist/NOTE.md`

### Session 31: Feed AI TLDR — scrape + summarize feed links (2026-04-05)

**Task picked:** "Feed AI TLDR integration" from next candidates — add an "AI Generate TLDR" button to the Feed creation form that scrapes the linked page and drafts a summary via OpenRouter. Chosen because it's explicitly called out in IDEA.md ("An 'AI Generate TLDR' button scrapes the linked page and drafts the summary, showcasing the AI integration naturally"), leverages existing OpenRouterService, and completes the Feed app feature set.

**What was done:**
- Built Feed AI TLDR — full-stack feature:
  - **Backend** (NestJS):
    - `AiTldrController` at `POST /api/apps/feeds/ai-tldr`. Fetches URL HTML, strips to plain text via `stripHtmlToText()` (removes script/style/nav/header/footer blocks, strips tags, decodes entities, collapses whitespace, truncates to 8000 chars). Sends to OpenRouterService with summarization prompt (temperature 0.3, max 256 tokens). Non-streaming — collects all chunks and returns `{ data: { tldr } }`.
    - Auth + whitelist + 1 credit cost (same restrictions as feed creation).
  - **Frontend** (React):
    - Added `generateAiTldr(url)` to `apps/feeds/lib/api.ts`.
    - Added "AI Generate" ghost button next to TLDR label in creation form. Disabled when no URL entered. Shows "Generating..." while loading. Populates TLDR field on success. Invalidates auth query to update credit display.
- Fixed Docker container SSL issue:
  - `node:22-slim` runtime stage was missing `ca-certificates` package, causing `UNABLE_TO_GET_ISSUER_CERT_LOCALLY` on outbound HTTPS fetches.
  - Added `RUN apt-get update && apt-get install -y ca-certificates` + `ENV NODE_OPTIONS="--use-openssl-ca"` to runtime stage.

**Verification:**
- Lint and build pass clean
- Deployed to VM via `make deploy`
- Logged in as admin (`irvingdinh@gmail.com`) via Firebase custom token
- Desktop screenshot (1280x720): Feed page shows "Post a Link" form with "AI Generate" button next to TLDR label
- End-to-end test: entered `https://react.dev/blog/2024/12/05/react-19` → clicked "AI Generate" → TLDR auto-populated with accurate 2-sentence summary about React 19 features
- Mobile screenshot (390x844): clean layout, AI Generate button visible and readable

**Files changed:**
- Created: `api/src/apps/controllers/feeds/ai-tldr.controller.ts`
- Modified: `api/src/apps/controllers/feeds/index.ts` (registered AiTldrController)
- Modified: `api/Dockerfile` (added ca-certificates + NODE_OPTIONS to runtime stage)
- Modified: `ui/src/apps/feeds/lib/api.ts` (added generateAiTldr)
- Modified: `ui/src/apps/feeds/pages/feeds-page/feeds-page.tsx` (added AI Generate button + handler)
- Docs: `docs/FEED.md` (updated), `dist/NOTE.md`

### Session 30: Dynamic Command Palette — user commands in Cmd+K (2026-04-05)

**Task picked:** "Dynamic command palette" from next candidates — surface user's custom AI commands directly in the Cmd+K palette alongside built-in tools. Chosen because the command palette is the signature Raycast-inspired interaction pattern, and user-defined commands were buried behind a "My Commands" link. Making them searchable and launchable from the palette ties together the user-defined commands feature with the core UX.

**What was done:**
- Made the command palette dynamic — authenticated users' AI commands now appear in a dedicated "My Commands" group:
  - **Data fetching**: `useQuery(["ai-commands"])` with `fetchAiCommands()`, enabled only when `!!user`. 30s stale time to avoid refetching on every palette open.
  - **Merge logic**: `useMemo` merges static `ITEMS` array with user commands. Each command maps to `{ emoji, label, description, path, group: "My Commands" }`.
  - **Emoji icon support**: Extended `CommandItem` type to support both `icon` (Hugeicons component for built-in items) and `emoji` (string for user commands). Render checks `emoji` first, falls back to `icon`.
  - **Group ordering**: Refactored `groupItems()` to use a `GROUP_ORDER` array: Apps → AI → My Commands → Tools. Extensible for future groups.
  - **Search**: User commands are searchable by name and description, same as built-in items.
  - **Navigation**: Clicking a user command navigates to `/app/ai/commands/:id` (the run page).

**Verification:**
- Lint and build pass clean
- Deployed to VM via `make deploy`
- Desktop screenshot (1280x720): welcome page command palette shows 4 groups when authenticated
- Search test: typing "code" surfaces `📝 Code Reviewer` custom command under "My Commands" alongside matching built-in items
- Navigation test: clicking user command navigates to correct run page (`/app/ai/commands/019d5cf0-...`)
- Mobile screenshot (390x844): clean layout, palette renders well

**Files changed:**
- Modified: `ui/src/apps/core/components/command-palette/command-palette.tsx` (dynamic fetching, emoji support, group ordering)
- Docs: `docs/COMMAND_PALETTE.md` (updated), `dist/NOTE.md`

### Session 29: Anonymous AI Allowance — free tries for first-time visitors (2026-04-05)

**Task picked:** "Anonymous AI allowance" from IDEA.md — per-session 5 free uses without login. Chosen because it directly improves the first-time visitor experience: AI tools are the standout feature, but without this, unauthenticated users can't try them at all. This removes the sign-in barrier for discovery.

**What was done:**
- Built Anonymous AI Allowance — full-stack feature:
  - **Backend** (NestJS):
    - `AnonymousUsageService`: in-memory session tracking with cookie-based session IDs. 5 free uses per session (24h TTL). Hourly cleanup of expired sessions. Located in `core/services/` — available to all modules via `CoreModule`.
    - `GET /api/anonymous-usage`: returns `{ remaining, total }` for the current session. Sets session cookie if not present.
    - Updated all 5 AI controllers (Ask, Improve Writing, Grammar Check, Translation, Synonym/Acronym): authenticated users use credits (unchanged), anonymous users consume from session allowance. Returns 402 with "Free tries exhausted. Sign in for 100 daily credits." when depleted.
    - User-defined AI commands still require authentication (they're per-user).
  - **Frontend** (React + TanStack Query):
    - `fetchAnonymousUsage()` API client in `apps/ai/lib/api.ts`
    - `useAnonymousUsage()` hook in `apps/ai/lib/use-anonymous-usage.ts` — only fetches when user is not authenticated
    - All 5 AI pages updated: button shows "Action · free" for anonymous with remaining, "Sign in to use" when exhausted. Anonymous users can actually use the tools (not just see the login dialog).
    - Sidebar footer: authenticated shows credit balance (unchanged), anonymous shows "X/5 free AI tries" with sparkles icon.
    - After each anonymous use, `["anonymous-usage"]` query is invalidated to refresh the count.

**Verification:**
- Lint and build pass clean
- Deployed to VM via `make deploy`
- Verified with Playwright

**Files changed:**
- Created: `api/src/core/services/anonymous-usage.service.ts`
- Created: `api/src/users/controllers/anonymous-usage/index.controller.ts`, `index.ts`
- Created: `ui/src/apps/ai/lib/use-anonymous-usage.ts`
- Created: `ui/src/apps/core/components/app-layout/app-sidebar-footer-free-tries.tsx`
- Modified: `api/src/core/services/index.ts` (registered AnonymousUsageService)
- Modified: `api/src/users/controllers/index.ts` (registered anonymous-usage controllers)
- Modified: `api/src/apps/controllers/ai/ask.controller.ts` (anonymous support)
- Modified: `api/src/apps/controllers/ai/improve-writing.controller.ts` (anonymous support)
- Modified: `api/src/apps/controllers/ai/grammar-check.controller.ts` (anonymous support)
- Modified: `api/src/apps/controllers/ai/translation.controller.ts` (anonymous support)
- Modified: `api/src/apps/controllers/ai/synonym-acronym.controller.ts` (anonymous support)
- Modified: `ui/src/apps/ai/lib/api.ts` (added fetchAnonymousUsage)
- Modified: `ui/src/apps/ai/pages/quick-ask-page/quick-ask-page.tsx` (anonymous support)
- Modified: `ui/src/apps/ai/pages/improve-writing-page/improve-writing-page.tsx` (anonymous support)
- Modified: `ui/src/apps/ai/pages/grammar-check-page/grammar-check-page.tsx` (anonymous support)
- Modified: `ui/src/apps/ai/pages/translation-page/translation-page.tsx` (anonymous support)
- Modified: `ui/src/apps/ai/pages/synonym-acronym-page/synonym-acronym-page.tsx` (anonymous support)
- Modified: `ui/src/apps/core/components/app-layout/app-sidebar-footer.tsx` (anonymous tries display)
- Docs: `docs/ANONYMOUS_AI_ALLOWANCE.md` (new), `dist/NOTE.md`

### Session 28: User-defined AI Commands — the standout feature (2026-04-05)

**Task picked:** "User-defined AI commands" from IDEA.md — the standout feature. Users create their own AI tools with custom system prompts, modeled after Raycast AI Commands. The natural next step after completing all 5 built-in AI presets and the credits system.

**What was done:**
- Built User-defined AI Commands — full-stack feature:
  - **Backend** (NestJS + TypeORM + SQLite):
    - `AiCommandEntity`: id (UUIDv7), name (varchar), icon (varchar nullable — emoji), system_prompt (text), user_id (FK), timestamps
    - 6 controllers under `/api/apps/ai/commands`: list (GET, user's commands), show (GET /:id, owner only), store (POST), update (PATCH /:id), destroy (DELETE /:id), run (POST /:id/run — SSE streaming, 1 credit)
    - Run controller loads command's `system_prompt`, streams via `OpenRouterService` — same pattern as built-in presets but with dynamic system prompt
  - **Frontend** (React + TanStack Query):
    - `AiCommandsPage` at `/app/ai/commands`: list page with "New Command" button, inline creation form (icon + name + system prompt), card grid of user's commands, empty state, sign-in prompt for unauthenticated
    - `AiCommandPage` at `/app/ai/commands/:id`: command run page with emoji + name header, edit button (inline form), delete button, text input, "Run - 1 credit" button, streaming Markdown response, Stop/Copy/Clear, Cmd+Enter shortcut
  - Added CRUD functions + `streamAiCommand()` to `ui/src/apps/ai/lib/api.ts`
  - Added `ApiAiCommand` type to `ui/src/apps/ai/lib/types.ts`
  - Registered in sidebar ("My Commands" with CommandIcon), command palette (26 items), welcome page quick access (25 tiles), and router

**Verification:**
- Lint and build pass clean
- Deployed to VM via `make deploy`
- Desktop screenshots (1280x720): welcome page shows sidebar with "My Commands" in AI group, commands list page shows empty state then created "Code Reviewer" command card, run page shows emoji + name + input + button
- Mobile screenshots (390x844): clean layout on both pages
- Welcome page grid: 25 items confirmed
- End-to-end flow tested: created "Code Reviewer" command with system prompt, navigated to run page, verified UI elements

**Files changed:**
- Created: `api/src/core/entities/ai-command.entity.ts`
- Created: `api/src/apps/controllers/ai-commands/` (index, show, store, update, destroy, run controllers + barrel)
- Created: `ui/src/apps/ai/lib/types.ts`
- Created: `ui/src/apps/ai/pages/ai-commands-page/ai-commands-page.tsx`, `index.ts`
- Created: `ui/src/apps/ai/pages/ai-command-page/ai-command-page.tsx`, `index.ts`
- Modified: `api/src/core/entities/index.ts` (added AiCommandEntity)
- Modified: `api/src/apps/apps.module.ts` (added AiCommandEntity to TypeOrmModule)
- Modified: `api/src/apps/controllers/index.ts` (added aiCommandsControllers)
- Modified: `ui/src/apps/ai/lib/api.ts` (added commands CRUD + streamAiCommand)
- Modified: `ui/src/router.tsx` (2 new routes)
- Modified: `ui/src/apps/core/components/app-layout/app-sidebar.tsx` (added My Commands)
- Modified: `ui/src/apps/core/components/command-palette/command-palette.tsx` (added My AI Commands)
- Modified: `ui/src/apps/core/pages/welcome-page/welcome-page.tsx` (added Commands tile)
- Docs: `docs/AI_COMMANDS.md` (new), `docs/UI_ARCHITECTURE.md` (updated), `dist/NOTE.md`

### Session 27: AI Synonym / Acronym — fifth and final built-in AI preset (2026-04-05)

**Task picked:** "AI Synonym / Acronym" from IDEA.md — the last built-in AI preset (5/5). Completes the AI section milestone. All five presets from IDEA.md are now live: Quick Ask, Improve Writing, Grammar Check, Translation, Synonym/Acronym.

**What was done:**
- Built AI Synonym / Acronym — full-stack feature:
  - **Backend**: `SynonymAcronymController` at `POST /api/apps/ai/synonym-acronym`. System prompt handles both synonyms (5-10 alternatives with usage notes) and acronym expansion (full form + explanation + context). Max input 1000 chars (shorter than other AI tools since input is typically a single word or phrase).
  - **Frontend**: `SynonymAcronymPage` with textarea input ("Enter a word, phrase, or acronym..."), "Look up · 1 credit" button, streaming result rendered as Markdown (via `react-markdown` + `remark-gfm` — same as Quick Ask, since output is structured lists rather than plain corrected text).
- Added `streamSynonymAcronym()` to shared API client.
- Registered in sidebar (BookOpen02Icon), command palette (25 items), welcome page quick access (24 tiles), and router.

**Verification:**
- Lint and build pass clean
- Deployed to VM via `make deploy`
- Desktop screenshot (1280x720): sidebar shows 5 AI tools, breadcrumb "irv.sh > AI > Synonym / Acronym"
- Mobile screenshot (390x844): clean layout
- Welcome page grid: 24 items confirmed via `document.querySelectorAll('.grid a').length`

**Files changed:**
- Created: `api/src/apps/controllers/ai/synonym-acronym.controller.ts`
- Created: `ui/src/apps/ai/pages/synonym-acronym-page/synonym-acronym-page.tsx`, `index.ts`
- Modified: `api/src/apps/controllers/ai/index.ts` (added SynonymAcronymController)
- Modified: `ui/src/apps/ai/lib/api.ts` (added streamSynonymAcronym)
- Modified: `ui/src/router.tsx` (new route)
- Modified: `ui/src/apps/core/components/app-layout/app-sidebar.tsx` (added Synonym / Acronym)
- Modified: `ui/src/apps/core/components/command-palette/command-palette.tsx` (added Synonym / Acronym)
- Modified: `ui/src/apps/core/pages/welcome-page/welcome-page.tsx` (added Synonym tile)
- Docs: `docs/AI_SYNONYM_ACRONYM.md` (new), `docs/UI_ARCHITECTURE.md` (updated), `dist/NOTE.md`

### Session 26: AI Grammar Check + Translation — third and fourth AI presets (2026-04-05)

**Task picked:** "AI Grammar Check" and "AI Translation" from IDEA.md — the third and fourth AI presets. Batched as one task because they follow the exact same pattern (new controller + new page + registration). Brings the AI section to 4/5 built-in presets, making it feel substantial.

**What was done:**
- Built AI Grammar Check — full-stack feature:
  - **Backend**: `GrammarCheckController` at `POST /api/apps/ai/grammar-check`. System prompt focused narrowly on fixing errors without restyling (vs Improve Writing which actively polishes).
  - **Frontend**: `GrammarCheckPage` with textarea input, "Check · 1 credit" button, streaming result labeled "Corrected".
- Built AI Translation — full-stack feature:
  - **Backend**: `TranslationController` at `POST /api/apps/ai/translate`. DTO includes `targetLanguage` field. System prompt instructs natural, fluent translation.
  - **Frontend**: `TranslationPage` with language selector (20 languages), textarea input, "Translate · 1 credit" button, streaming result labeled "Translated". The only AI tool with an additional input control.
- Added `streamGrammarCheck()` and `streamTranslation()` to shared API client.
- Registered both in sidebar (TextCheckIcon, LanguageSquareIcon), command palette (24 items), welcome page quick access (23 tiles), and router.

**Verification:**
- Lint and build pass clean
- Deployed to VM via `make deploy`
- Desktop screenshots (1280x720): both pages show correct breadcrumbs, sidebar with 4 AI tools
- Mobile screenshots (390x844): clean layout, language selector renders well on Translation page
- Welcome page grid: 23 items visible, Grammar and Translate tiles present

**Files changed:**
- Created: `api/src/apps/controllers/ai/grammar-check.controller.ts`
- Created: `api/src/apps/controllers/ai/translation.controller.ts`
- Created: `ui/src/apps/ai/pages/grammar-check-page/grammar-check-page.tsx`, `index.ts`
- Created: `ui/src/apps/ai/pages/translation-page/translation-page.tsx`, `index.ts`
- Modified: `api/src/apps/controllers/ai/index.ts` (added both controllers)
- Modified: `ui/src/apps/ai/lib/api.ts` (added streamGrammarCheck, streamTranslation)
- Modified: `ui/src/router.tsx` (2 new routes)
- Modified: `ui/src/apps/core/components/app-layout/app-sidebar.tsx` (2 new sidebar items)
- Modified: `ui/src/apps/core/components/command-palette/command-palette.tsx` (2 new items)
- Modified: `ui/src/apps/core/pages/welcome-page/welcome-page.tsx` (2 new tiles)
- Docs: `docs/AI_GRAMMAR_CHECK.md` (new), `docs/AI_TRANSLATION.md` (new), `docs/UI_ARCHITECTURE.md` (updated), `dist/NOTE.md`

### Session 25: AI Improve Writing — second AI preset (2026-04-05)

**Task picked:** "AI Improve Writing" from IDEA.md — the second AI preset, following the pattern established by Quick Ask. Chosen because it's the most commonly reached-for AI utility (everyone wants to improve their writing), makes the AI section feel real with 2 tools, and is a natural stepping stone toward Grammar Check, Translation, and user-defined AI commands.

**What was done:**
- Built AI Improve Writing — full-stack feature:
  - **Backend** (NestJS):
    - `ImproveWritingController`: `POST /api/apps/ai/improve-writing`. Same pattern as AskController — validates auth, deducts 1 credit, streams OpenRouter response as SSE. Specialized system prompt for writing improvement (fix grammar, improve clarity, enhance flow, keep original meaning/tone/language, return only improved text).
  - **Frontend** (React):
    - Refactored `api.ts`: extracted shared `streamSSE()` helper. Both `streamAskAI` and `streamImproveWriting` delegate to it. Future AI tools just need a thin wrapper.
    - `ImproveWritingPage`: textarea input ("Paste your text here to improve..."), "Improve · 1 credit" button, Stop/Copy/Clear, Cmd+Enter shortcut. Result rendered as plain text with `whitespace-pre-wrap` (not Markdown — the output is the user's improved text, not a formatted response). No `react-markdown` dependency, smaller bundle.
  - Added "Improve Writing" to sidebar (EditIcon), command palette (22 items total), and welcome page quick access (21 tiles).

**Verification:**
- Lint and build pass clean
- API route registered: `POST /api/apps/ai/improve-writing`
- Welcome page grid: 21 items / 3 cols = 7 perfect rows on mobile

**Files changed:**
- Created: `api/src/apps/controllers/ai/improve-writing.controller.ts`
- Created: `ui/src/apps/ai/pages/improve-writing-page/improve-writing-page.tsx`, `index.ts`
- Modified: `api/src/apps/controllers/ai/index.ts` (added ImproveWritingController)
- Modified: `ui/src/apps/ai/lib/api.ts` (refactored: shared streamSSE + added streamImproveWriting)
- Modified: `ui/src/router.tsx` (new route)
- Modified: `ui/src/apps/core/components/app-layout/app-sidebar.tsx` (added Improve Writing)
- Modified: `ui/src/apps/core/components/command-palette/command-palette.tsx` (added Improve Writing)
- Modified: `ui/src/apps/core/pages/welcome-page/welcome-page.tsx` (added Improve tile)
- Docs: `docs/AI_IMPROVE_WRITING.md` (new), `docs/UI_ARCHITECTURE.md` (updated), `dist/NOTE.md`

### Session 24: Quick Ask AI — first AI tool with OpenRouter streaming (2026-04-05)

**Task picked:** "Quick Ask AI" from IDEA.md — the first AI-powered tool, establishing the OpenRouter backend integration pattern. Chosen because credits system was ready, `OPENROUTER_API_KEY` was already in `.env.example`, and this is the foundation for all future AI tools (AI Improve Writing, Grammar Check, Translation, user-defined commands).

**What was done:**
- Built Quick Ask AI — full-stack feature:
  - **Backend** (NestJS):
    - `OpenRouterService`: shared service in `core/services/external/`. Async generator `chatStream()` that wraps the OpenRouter `/api/v1/chat/completions` endpoint with streaming. Configurable model, temperature, max_tokens per call. Parses SSE chunks and yields content strings.
    - `AskController`: `POST /api/apps/ai/ask`. Validates auth via `OptionalAuthGuard`, deducts 1 credit via `CreditService.consume()`, streams response as SSE (`data: {"content": "..."}` events). Manual response handling via `@Res()` for streaming support.
    - Added `openrouter.apiKey` to `AppConfig` (optional — throws at call time if not set, not at startup).
  - **Frontend** (React):
    - `streamAskAI()` API client: reads SSE stream via `ReadableStream`, calls `onChunk` callback for each content chunk.
    - `QuickAskPage`: textarea input, "Ask · 1 credit" button (or "Sign in to ask" for unauthenticated), Stop button during streaming, Copy/Clear. Response rendered as Markdown via `react-markdown` + `remark-gfm` with prose styling. Blinking cursor during streaming. Cmd+Enter / Ctrl+Enter keyboard shortcut. Invalidates auth query after response to update credit display.
  - Added "AI" group to sidebar (between Apps and Tools), command palette (3 groups: Apps, AI, Tools), and welcome page quick access grid (20 items total).
  - Model: `google/gemini-2.0-flash-001`, temperature 0.7, max 4096 tokens.

**Verification:**
- API route registered: `POST /api/apps/ai/ask` ✓
- Unauthenticated request returns 401 ✓
- Desktop screenshot (1280x720): sidebar shows AI group, breadcrumb "AI > Quick Ask", textarea + button ✓
- Mobile screenshot (390x844): clean layout, proper sizing ✓
- Welcome page: command palette shows "AI" group with "Quick Ask AI" entry ✓

**Files changed:**
- Created: `api/src/core/services/external/openrouter.service.ts`
- Created: `api/src/apps/controllers/ai/ask.controller.ts`, `index.ts`
- Created: `ui/src/apps/ai/lib/api.ts`
- Created: `ui/src/apps/ai/pages/quick-ask-page/quick-ask-page.tsx`, `index.ts`
- Modified: `api/src/core/config/config.ts` (added openrouter config)
- Modified: `api/src/core/services/external/index.ts` (added OpenRouterService)
- Modified: `api/src/apps/controllers/index.ts` (added aiControllers)
- Modified: `ui/src/router.tsx` (new route)
- Modified: `ui/src/apps/core/components/app-layout/app-sidebar.tsx` (AI group)
- Modified: `ui/src/apps/core/components/command-palette/command-palette.tsx` (AI group + item)
- Modified: `ui/src/apps/core/pages/welcome-page/welcome-page.tsx` (Ask AI tile)
- Docs: `docs/QUICK_ASK_AI.md` (new), `docs/UI_ARCHITECTURE.md` (updated), `dist/NOTE.md`

### Session 23: Credits System + Playwright Login Automation (2026-04-05)

**Task picked:** "Credits System" from IDEA.md — the prerequisite for all AI tools. Also addressed the Human Steering blocker: Playwright login automation.

**What was done:**
- Built Credits System — full-stack feature:
  - **Backend** (NestJS + TypeORM + SQLite):
    - `CreditEntity`: id (UUID), user_id (unique FK), balance (integer, default 100), last_refill_at (datetime)
    - `CreditService`: getOrCreate (lazy init), getBalance (with daily auto-refill), consume (deduct + check)
    - `GET /api/credits` — standalone endpoint with `OptionalAuthGuard`
    - Credits included in `GET /api/auth` response (field: `credits`)
    - Admin users (`irvingdinh@gmail.com`) initialized with 10,000 credits
    - Daily refill: if balance < 100 and it's a new UTC day, refill to 100
  - **Frontend** (React):
    - `AppSidebarFooterCredits` component: lightning bolt icon + credit count
    - Displayed above user info in sidebar footer, only when authenticated
    - `ApiUser` type extended with `credits` field
- Solved Playwright Login Automation (Human Steering blocker):
  - Problem: Firebase magic link returns 400 from headless browser, Google OAuth needs popup
  - Solution: Firebase Admin SDK custom token → `signInWithCustomToken` in browser → post ID token to backend
  - Documented full recipe in `docs/PLAYWRIGHT_LOGIN.md`
  - Auth state saved to `.playwright-cli/auth-state.json` for reuse
- Bug fix: `OptionalAuthGuard` was missing on credits controller — requests returned 401 even with valid cookies. Added `@UseGuards(OptionalAuthGuard)` to fix.
- Removed Human Steering item (login automation) — resolved.

**Verification:**
- `GET /api/auth` returns `{ credits: 100 }` for authenticated user ✓
- `GET /api/credits` returns `{ balance: 100, last_refill_at: ... }` ✓
- Sidebar shows "100 credits" with lightning bolt icon ✓
- Desktop screenshot verified (1280x720) ✓
- Mobile screenshot verified (390x844) ✓

**Files changed:**
- Created: `api/src/core/entities/credit.entity.ts`
- Created: `api/src/users/services/credit.service.ts`
- Created: `api/src/users/controllers/credits/index.controller.ts`, `index.ts`
- Created: `ui/src/apps/core/components/app-layout/app-sidebar-footer-credits.tsx`
- Modified: `api/src/core/entities/index.ts` (added CreditEntity)
- Modified: `api/src/users/users.module.ts` (added CreditEntity, CreditService, exports)
- Modified: `api/src/users/controllers/index.ts` (added creditsControllers)
- Modified: `api/src/users/controllers/auth/index.controller.ts` (include credits in response)
- Modified: `ui/src/apps/user/lib/types.ts` (added credits field)
- Modified: `ui/src/apps/core/components/app-layout/app-sidebar-footer.tsx` (added credits display)
- Docs: `docs/CREDITS.md` (new), `docs/PLAYWRIGHT_LOGIN.md` (new), `docs/UI_ARCHITECTURE.md` (updated), `dist/NOTE.md`

### Session 22: Feed App — curated link blog with OG metadata (2026-04-05)

**Task picked:** "Feed app" from IDEA.md — the first content-oriented feature, turning irv.sh from a tools site into a personal brand portal. All 16 data transform tools were complete, making this the natural next step. Chosen because it exercises the full stack (NestJS entity + controllers + React page) and adds a new dimension to the site.

**What was done:**
- Built Feed app — full-stack feature:
  - **Backend** (NestJS + TypeORM + SQLite):
    - `FeedEntity`: id (UUIDv7), url, title, tldr (text), thumbnail_url (varchar, nullable), author_id (FK), created_at, updated_at
    - 5 controllers: list (public, paginated, searchable), show (public), store (auth + whitelisted), destroy (auth + owner), OG metadata fetch (auth)
    - OG metadata endpoint: fetches source URL, extracts og:title, og:description, og:image via regex. Falls back to `<title>` and `description` meta. 10s timeout.
    - Whitelist-gated creation: only `irvingdinh@gmail.com` can post
  - **Frontend** (React + TanStack Query):
    - Card grid layout: 1 col mobile, 2 cols tablet, 3 cols desktop
    - Each card: aspect-video thumbnail (or diamond placeholder), title (2-line clamp), TLDR (3-line clamp), author name, date
    - Cards link to external source URL (target="_blank")
    - Inline creation form (visible to whitelisted authors only): URL input + "Fetch OG" button, title, TLDR, thumbnail URL, Post button
    - Delete button for authors
    - Search and pagination
    - Empty state: "No links yet."
  - Added Feed to sidebar (News01Icon), command palette (19 items total), welcome page quick access (19 tiles)
- Fixed TypeORM entity bug: `@Column({ nullable: true })` with `string | null` type causes "Data type Object not supported" on better-sqlite3. Fixed by explicit `@Column({ type: 'varchar', nullable: true })`.
- Verified lint, build, deploy, and Playwright screenshots on desktop (1280x720) and mobile (390x844)

**Files changed:**
- Created: `api/src/core/entities/feed.entity.ts`
- Created: `api/src/apps/controllers/feeds/` (index, show, store, destroy, og controllers + barrel)
- Modified: `api/src/core/entities/index.ts`, `api/src/apps/controllers/index.ts`, `api/src/apps/apps.module.ts`
- Created: `ui/src/apps/feeds/lib/types.ts`, `ui/src/apps/feeds/lib/api.ts`
- Created: `ui/src/apps/feeds/pages/feeds-page/feeds-page.tsx`, `index.ts`
- Modified: `ui/src/router.tsx`, `ui/src/apps/core/components/app-layout/app-sidebar.tsx`
- Modified: `ui/src/apps/core/components/command-palette/command-palette.tsx`
- Modified: `ui/src/apps/core/pages/welcome-page/welcome-page.tsx`
- Docs: `docs/FEED.md` (new), `docs/UI_ARCHITECTURE.md` (updated), `dist/NOTE.md`

### Session 21: Mobile UX Audit — polish and navigation fixes (2026-04-05)

**Task picked:** "Mobile UX audit" from Human Steering — screenshotted all 19 pages on iPhone 14 viewport (390x844), identified 3 issues, fixed them. Chosen because all 16 tools are built and the craft pass is due before adding new features. "The execution quality is the broadcast. No rough edges."

**Issues found and fixed:**

1. **Welcome page Quick Access grid: 4 cols → 3 cols on mobile**
   - Problem: 18 items in 4-col grid = 4 full rows + 1 partial row with 2 orphaned items. Looks unbalanced, small tap targets.
   - Fix: Changed `grid-cols-4` to `grid-cols-3` (kept `sm:grid-cols-6` for desktop). 18/3 = 6 perfect rows, no orphans, bigger tap targets.

2. **Welcome page Cmd+K hint: hidden on mobile**
   - Problem: "Use ⌘K anywhere to open this palette" is meaningless on mobile (no keyboard).
   - Fix: Added `hidden md:block` to hide the hint on mobile. Desktop still shows it.

3. **Command palette inaccessible on mobile tool pages**
   - Problem: On desktop, `Cmd+K` opens the command palette from any page. On mobile, once you leave the welcome page, there's no way to access the palette — you must open the full sidebar and navigate manually. Significant navigation gap.
   - Fix: Added a search icon button (`Search01Icon`) to `AppHeader`, visible only on mobile (`md:hidden`). Dispatches a custom `open-command-palette` DOM event. `CommandPaletteDialog` listens for this event and opens. Clean bridging pattern — no prop drilling or context needed.

**What was NOT an issue (already handled):**
- iOS Safari input zoom: All `Input`, `Textarea`, `SelectTrigger` components use `text-base md:text-sm` pattern — confirmed across all 19 pages
- Two-panel layouts (Markdown, SVG, Image Compressor): Stack correctly on mobile via `grid-cols-1 md:grid-cols-2`
- Form layouts: Stack vertically on mobile via `flex-col md:flex-row`
- Pastes creation form: Password/Expiry/Burn/Create layout works well on mobile

**Files changed:**
- Modified: `ui/src/apps/core/pages/welcome-page/welcome-page.tsx` (grid cols, hidden hint)
- Modified: `ui/src/apps/core/components/app-layout/app-header.tsx` (mobile search button)
- Modified: `ui/src/apps/core/components/command-palette/command-palette-dialog.tsx` (custom event listener)
- Docs: `docs/MOBILE_UX.md` (updated with new patterns), `dist/NOTE.md`

### Session 20: Placeholder Image Generator — completing the generator & converter tier (2026-04-05)

**Task picked:** "Placeholder Image Generator" from IDEA.md — the last generator & converter utility, completing the tier at 8/8. All planned data transform and generator/converter tools from IDEA.md are now implemented. Chosen because it closes out the entire utility tier cleanly before moving to bigger features (credits system, AI tools, feed app).

**What was done:**
- Built Placeholder Image Generator page at `/app/tools/placeholder` with:
  - Two modes: Solid color and Linear gradient
  - 6 size presets: 100x100, 200x200, 400x300, 800x600, 1200x630 (OG image), 1920x1080 (Full HD)
  - Custom size inputs with 1-4096px range
  - Dual color pickers: native `<input type="color">` + hex text input for precision
  - Gradient direction: Horizontal, Vertical, Diagonal
  - Optional text label: defaults to dimensions (e.g. "800x600"), customizable, toggleable
  - Auto-contrast text color: sRGB relative luminance calculation picks white or dark text
  - Live canvas preview: updates reactively on every setting change (no generate button)
  - Stats bar: size, mode, format info
  - Download PNG: saves as `placeholder-{W}x{H}.png`
  - Copy Image: clipboard via `ClipboardItem` + `toBlob`
  - Clear: resets to defaults (indigo #6366f1, 800x600)
  - Checkerboard transparency background on preview area
  - `pixelated` image rendering for small sizes (<=200px)
  - Responsive: all controls stack naturally on mobile
  - No external dependencies — all rendering via Canvas 2D API
- Added "Placeholder Image" entry to sidebar with `Image02Icon`, command palette (18 items total), and welcome page quick access (18 tiles)
- Verified lint and build pass
- Deployed to production VM and verified on desktop (1280x720) and mobile (390x844)

**Files changed:**
- Created: `ui/src/apps/tools/pages/placeholder-image-page/placeholder-image-page.tsx`, `index.ts`
- Modified: `ui/src/router.tsx` (new route), `ui/src/apps/core/components/app-layout/app-sidebar.tsx` (sidebar entry)
- Modified: `ui/src/apps/core/components/command-palette/command-palette.tsx` (new item)
- Modified: `ui/src/apps/core/pages/welcome-page/welcome-page.tsx` (new quick access tile)
- Docs: `docs/PLACEHOLDER_IMAGE.md` (new), `docs/UI_ARCHITECTURE.md` (updated), `dist/NOTE.md`

### Session 19: SVG Previewer — preview and optimize SVG markup (2026-04-05)

**Task picked:** "SVG Previewer / Optimizer" from IDEA.md — the seventh generator & converter utility, bringing that tier to 7/8. Chosen for frontend utility (previewing/cleaning SVG icons and illustrations), a visually distinct UX pattern (two-panel with live SVG rendering), and zero external dependencies (DOMParser + regex only).

**What was done:**
- Built SVG Previewer page at `/app/tools/svg` with:
  - Two-panel layout: SVG markup textarea (left/top) and live rendered preview (right/bottom)
  - Live preview updates reactively as user types — no button needed
  - Checkerboard transparency background (same pattern as Image Compressor)
  - Basic SVG optimization: strips XML comments, processing instructions, `<metadata>`, `<title>`, `<desc>` elements, collapses whitespace
  - Stats bar: original size, optimized size, savings percentage, viewBox and dimensions extracted from markup
  - Copy SVG (raw input), Copy Optimized (cleaned version), Download (saves optimized .svg file), Clear
  - Security sanitization: removes `<script>` elements, event handler attributes (`on*`), `javascript:` URLs from `href`/`xlink:href`/`src` — uses DOMParser for safe parsing
  - Sample SVG on load showcasing gradient, shapes (rect, circle, polygon), and text
  - Responsive: side-by-side on desktop, stacked on mobile (`grid-cols-1 md:grid-cols-2`)
  - No external dependencies — DOMParser, XMLSerializer, regex, and native JS only
- Added "SVG Previewer" entry to sidebar with `PenTool01Icon`, command palette (17 items total), and welcome page quick access (17 tiles)
- Verified lint and build pass

**Files changed:**
- Created: `ui/src/apps/tools/pages/svg-previewer-page/svg-previewer-page.tsx`, `index.ts`
- Modified: `ui/src/router.tsx` (new route), `ui/src/apps/core/components/app-layout/app-sidebar.tsx` (sidebar entry)
- Modified: `ui/src/apps/core/components/command-palette/command-palette.tsx` (new item)
- Modified: `ui/src/apps/core/pages/welcome-page/welcome-page.tsx` (new quick access tile)
- Docs: `docs/SVG_PREVIEWER.md` (new), `docs/UI_ARCHITECTURE.md` (updated), `dist/NOTE.md`

### Session 18: Image Compressor — compress and convert PNG/JPEG/WebP (2026-04-05)

**Task picked:** "Image Compressor / Converter" from IDEA.md — the sixth generator & converter utility, bringing that tier to 6/8. Chosen for mobile utility (compress photos before sharing), a visually distinct UX pattern (drag-and-drop + side-by-side preview), and zero external dependencies (Canvas API only).

**What was done:**
- Built Image Compressor page at `/app/tools/image` with:
  - Drag-and-drop zone or click-to-browse file picker. Accepts any image the browser can render (PNG, JPEG, WebP, GIF, BMP, SVG)
  - Format selector: PNG, JPEG, WebP — toggle group matching QR Code's size selector pattern
  - Quality presets: Low (30%), Medium (60%), High (80%), Max (100%) — disabled for PNG (lossless)
  - Convert button re-processes with current format/quality settings
  - Stats bar: original size + dimensions, output size, savings percentage (green for smaller, red for larger)
  - Side-by-side before/after preview with checkerboard background (`repeating-conic-gradient`) for transparency visualization
  - Download saves in selected format, Copy copies to clipboard (falls back to PNG for browser compatibility)
  - Clear properly revokes all Object URLs to prevent memory leaks
  - Responsive: side-by-side on desktop, stacked on mobile (`grid-cols-1 md:grid-cols-2`)
  - No external dependencies — all processing via native Canvas API (`toBlob`)
- Added "Image Compressor" entry to sidebar with `FileImageIcon`, command palette (16 items total), and welcome page quick access (16 tiles)
- Verified lint and build pass
- Deployed to production VM and verified on desktop (1280x720) and mobile (390x844)
- Functional test: uploaded a 200x200 PNG gradient (107.6 KB), converted to WebP at High quality — output was 1.2 KB (99% smaller)

**Files changed:**
- Created: `ui/src/apps/tools/pages/image-compressor-page/image-compressor-page.tsx`, `index.ts`
- Modified: `ui/src/router.tsx` (new route), `ui/src/apps/core/components/app-layout/app-sidebar.tsx` (sidebar entry)
- Modified: `ui/src/apps/core/components/command-palette/command-palette.tsx` (new item)
- Modified: `ui/src/apps/core/pages/welcome-page/welcome-page.tsx` (new quick access tile)
- Docs: `docs/IMAGE_COMPRESSOR.md` (new), `docs/UI_ARCHITECTURE.md` (updated), `dist/NOTE.md`

### Session 17: Lorem Ipsum Generator — placeholder text for mockups (2026-04-05)

**Task picked:** "Lorem Ipsum Generator" from IDEA.md — the fifth generator & converter utility, bringing that tier to 5/8. Chosen for daily utility in prototyping and a clean "generator" UX pattern (configure + generate, no text input needed).

**What was done:**
- Built Lorem Ipsum Generator page at `/app/tools/lorem` with:
  - Mode selector: Paragraphs, Sentences, Words — each with appropriate count presets
  - Count presets: Paragraphs (1/3/5/10), Sentences (1/3/5/10/20), Words (10/25/50/100/200)
  - "Start with Lorem ipsum..." toggle — classic opening sentence when enabled
  - Generate button produces text immediately
  - Copy with 2s "Copied" feedback, Clear resets output
  - Output area with paragraph/sentence/word count label
  - ~190-word Latin vocabulary pool with realistic sentence construction (random length 6-15 words, occasional commas)
  - Paragraphs are 4-7 sentences each, separated by double newlines
  - No external dependencies — all generation logic is native JS
- Added "Lorem Ipsum" entry to sidebar with `TextAlignJustifyLeftIcon`, command palette (15 items total), and welcome page quick access (15 tiles)
- Verified lint and build pass

**Files changed:**
- Created: `ui/src/apps/tools/pages/lorem-ipsum-page/lorem-ipsum-page.tsx`, `index.ts`
- Modified: `ui/src/router.tsx` (new route), `ui/src/apps/core/components/app-layout/app-sidebar.tsx` (sidebar entry)
- Modified: `ui/src/apps/core/components/command-palette/command-palette.tsx` (new item)
- Modified: `ui/src/apps/core/pages/welcome-page/welcome-page.tsx` (new quick access tile)
- Docs: `docs/LOREM_IPSUM.md` (new), `docs/UI_ARCHITECTURE.md` (updated), `dist/NOTE.md`

### Session 16: Markdown Preview — live two-panel editor with GFM support (2026-04-05)

**Task picked:** "Markdown Preview" from IDEA.md — the fourth generator & converter utility, bringing that tier to 4/8. Chosen for high daily utility (every developer previews READMEs, PR descriptions, docs) and a visually distinct UX pattern (live two-panel input/preview).

**What was done:**
- Built Markdown Preview page at `/app/tools/markdown` with:
  - Live two-panel layout: markdown input (left/top) and rendered preview (right/bottom)
  - GitHub Flavored Markdown (GFM) via `remark-gfm` — tables, task lists, strikethrough, autolinks
  - Tailwind Typography (`prose prose-sm dark:prose-invert`) for proper heading, list, code, table, blockquote styling
  - Copy Markdown — copies raw markdown source
  - Copy HTML — copies rendered HTML from preview panel (via DOM ref `innerHTML`)
  - Clear — resets to empty
  - Sample markdown content on load showcasing headings, lists, code blocks, tables, and task lists
  - Responsive: side-by-side on desktop, stacked on mobile (`grid-cols-1 md:grid-cols-2`)
- Added `react-markdown@10.1.0`, `remark-gfm@4.0.1`, `@tailwindcss/typography@0.5.19` as dependencies
- Added `@plugin "@tailwindcss/typography"` to `globals.css`
- Added "Markdown Preview" entry to sidebar with `QuillWrite01Icon`, command palette (14 items total), and welcome page quick access (14 tiles)
- Verified lint and build pass
- Deployed to production VM and verified on desktop (1280x720) and mobile (390x844)

**Files changed:**
- Created: `ui/src/apps/tools/pages/markdown-preview-page/markdown-preview-page.tsx`, `index.ts`
- Modified: `ui/src/router.tsx` (new route), `ui/src/apps/core/components/app-layout/app-sidebar.tsx` (sidebar entry)
- Modified: `ui/src/apps/core/components/command-palette/command-palette.tsx` (new item)
- Modified: `ui/src/apps/core/pages/welcome-page/welcome-page.tsx` (new quick access tile)
- Modified: `ui/src/styles/globals.css` (added `@tailwindcss/typography` plugin)
- Modified: `ui/package.json`, `ui/bun.lock` (new deps)
- Docs: `docs/MARKDOWN_PREVIEW.md` (new), `docs/UI_ARCHITECTURE.md` (updated), `dist/NOTE.md`

### Session 15: Color Converter — bidirectional multi-format color tool (2026-04-05)

**Task picked:** "Color Converter" from IDEA.md — the third generator & converter utility, and the tool every frontend dev reaches for weekly when working with CSS, Tailwind, or design tokens. Chosen for high practical value and a visually distinct UX pattern (color swatch + bidirectional editing).

**What was done:**
- Built Color Converter page at `/app/tools/color` with:
  - Bidirectional multi-field editing: HEX, RGB, HSL, OKLCH — edit any field, all others update live
  - Color swatch preview (large, clickable) that opens the native color picker
  - Per-field copy buttons with 2s "Copied" feedback
  - Copy All copies all 4 formats as labeled lines
  - Clear resets to black (#000000)
  - Input validation: invalid values show red border, other fields retain last valid state
  - Full OKLab color space math: sRGB -> linear sRGB -> OKLab (Bjorn Ottosson's matrices) -> OKLCH (polar)
  - Flexible input parsing: accepts CSS functional notation (`rgb(...)`, `hsl(...)`, `oklch(...)`) or bare values
  - No external dependencies — all conversion math is native JS
- Added "Color Converter" entry to sidebar under Tools with `ColorsIcon`
- Added to command palette (13 items total: 2 apps + 11 tools) and welcome page quick access (13 tiles)
- Verified lint and build pass

**Files changed:**
- Created: `ui/src/apps/tools/pages/color-converter-page/color-converter-page.tsx`, `index.ts`
- Modified: `ui/src/router.tsx` (new route), `ui/src/apps/core/components/app-layout/app-sidebar.tsx` (sidebar entry)
- Modified: `ui/src/apps/core/components/command-palette/command-palette.tsx` (new item)
- Modified: `ui/src/apps/core/pages/welcome-page/welcome-page.tsx` (new quick access tile)
- Docs: `docs/COLOR_CONVERTER.md` (new), `docs/UI_ARCHITECTURE.md` (updated), `dist/NOTE.md`

### Session 14: Command Palette — the signature interaction pattern (2026-04-05)

**Task picked:** "Command Palette" from IDEA.md — described as "the signature interaction pattern" inspired by Raycast's launcher. The highest-impact feature remaining: the welcome page was a lorem ipsum placeholder, and there was no way to discover all 12 tools from a single entry point.

**What was done:**
- Built Command Palette component at `src/apps/core/components/command-palette/` with:
  - Search input that filters all 12 items (2 apps + 10 tools) by label and description
  - Grouped results: "Apps" (Pastes, URLs) and "Tools" (10 data transform utilities)
  - Keyboard navigation: Arrow Up/Down to move selection, Enter to navigate, selected item auto-scrolls into view
  - Mouse interaction: hover to select, click to navigate
  - No external dependencies — native filtering, keyboard events, existing Dialog component
- Created `CommandPaletteDialog` — the Cmd+K / Ctrl+K overlay:
  - Global `keydown` listener for `Meta+K` / `Ctrl+K` toggles the dialog
  - Positioned at top-20% of viewport, auto-focuses the search input
  - Mounted in `AppLayout` so it's available on every page
- Redesigned the Welcome Page (was lorem ipsum) with:
  - "irv.sh" heading + tagline ("Quick-access tools. No install required.")
  - Command palette as the hero element — inline, visible, search-ready
  - Cmd+K keyboard hint below the palette
  - Quick Access grid — 12 icon tiles (4 columns mobile, 6 columns desktop) linking to all apps and tools
  - Vertically centered layout
- Verified on desktop (1280x720) and mobile (iPhone 14 — 390x844)
- Deployed to production VM

**Files changed:**
- Created: `ui/src/apps/core/components/command-palette/command-palette.tsx`, `command-palette-dialog.tsx`, `index.ts`
- Modified: `ui/src/apps/core/components/app-layout/app-layout.tsx` (mount `CommandPaletteDialog`)
- Modified: `ui/src/apps/core/pages/welcome-page/welcome-page.tsx` (full redesign)
- Docs: `docs/COMMAND_PALETTE.md` (new), `docs/UI_ARCHITECTURE.md` (updated), `dist/NOTE.md`

### Session 13: Cron Expression Builder — completing the lower-frequency tier (2026-04-05)

**Task picked:** "Cron Expression Builder" from IDEA.md — the last "lower frequency, high value" tool, completing that entire tier. Chosen to close out the lower-frequency tier before moving to higher-impact features like the command palette.

**What was done:**
- Built Cron Expression Builder page at `/app/tools/cron` with:
  - 8 preset shortcuts: Every minute, Every 15 min, Hourly, Daily midnight, Weekdays 9 AM, Every Monday, Every 6 hours, 1st of month
  - Expression input (single source of truth) — editable, bidirectionally synced with field editor
  - Visual 5-field editor: Minute, Hour, Day of Month, Month, Day of Week — individual inputs with validation (red border on invalid)
  - Field labels: full names on desktop (Minute, Hour, etc.), short names on mobile (MIN, HOUR, etc.)
  - Human-readable description: natural language like "At 9:00 AM, Monday through Friday" — updates reactively
  - Next 5 execution times: computed via brute-force minute iteration (max 1 year scan)
  - Copy Expression with 2s feedback, Clear resets to `* * * * *`
  - Syntax helper text explaining `*`, `*/N`, `N-M`, `N,M`
  - Full cron field syntax: specific values, ranges, steps, lists, and combinations
  - No external dependencies — all parsing, description, and next-execution logic is native JS
- Added "Cron Builder" entry to sidebar under Tools section with `TimeScheduleIcon`
- Fixed a description bug: `parseInt("1-5", 10)` returns `1`, causing range expressions to be described as single values. Fixed by checking for compound syntax (`-`, `,`, `*/`) before falling through to simple number parsing in month and DOW sections.
- Verified on desktop (1280x720) and mobile (iPhone 14 — 390x844)
- Deployed to production VM

**Files changed:**
- Created: `ui/src/apps/tools/pages/cron-page/cron-page.tsx`, `index.ts`
- Modified: `ui/src/router.tsx` (new route), `ui/src/apps/core/components/app-layout/app-sidebar.tsx` (sidebar entry)
- Docs: `docs/CRON_BUILDER.md` (new), `docs/UI_ARCHITECTURE.md` (added Cron tool), `dist/NOTE.md`

### Session 12: QR Code Generator — second generator & converter utility (2026-04-05)

**Task picked:** "QR Code Generator" from IDEA.md — the second "generator & converter" utility, continuing the tier after Hash Generator. Chosen because it pairs naturally with the URL shortener (noted in IDEA.md) and is visually distinct from all text-based tools.

**What was done:**
- Built QR Code Generator page at `/app/tools/qr` with:
  - Reactive QR code rendering — code appears and updates as user types (no button needed)
  - Input field for URL or text (single-line `Input`, not `Textarea` — URLs are typically one line)
  - Size selector: S (128px) / M (256px, default) / L (512px) toggle group
  - Download PNG: exports canvas as PNG file via `toDataURL` + temporary `<a>` element
  - Copy Image: copies canvas to clipboard via `toBlob` + `ClipboardItem`
  - Clear: resets input
  - Size and error correction info displayed below QR code ("256 x 256px · Error correction: M")
  - Uses `qrcode.react` (`QRCodeCanvas`) — second external library added for a tool
- Added "QR Code" entry to sidebar under Tools section with `QrCodeIcon`
- Verified on desktop (1280x720) and mobile (iPhone 14 — 390x844)
- Deployed to production VM

**Files changed:**
- Created: `ui/src/apps/tools/pages/qr-code-page/qr-code-page.tsx`, `index.ts`
- Modified: `ui/src/router.tsx` (new route), `ui/src/apps/core/components/app-layout/app-sidebar.tsx` (sidebar entry)
- Added dependency: `qrcode.react@4.2.0`
- Docs: `docs/QR_CODE.md` (new), `docs/UI_ARCHITECTURE.md` (added QR Code tool), `dist/NOTE.md`

### Session 11: Regex Tester — first lower-frequency high-value utility (2026-04-05)

**Task picked:** "Regex Tester" from IDEA.md — the first "lower frequency, high value" tool, starting the fourth tier after completing all high-frequency, medium-frequency, and the first generator & converter tool.

**What was done:**
- Built Regex Tester page at `/app/tools/regex` with:
  - Live pattern matching — results update reactively as user types pattern or test string (no button needed)
  - Pattern input with `/pattern/flags` visual notation (decorative slash delimiters)
  - Flag toggles: `g` (global), `i` (case insensitive), `m` (multiline), `s` (dotall) — toggle buttons with active/inactive states
  - Highlighted preview: full test string with matches wrapped in `<mark>` elements (yellow background, dark mode aware)
  - Match details: numbered matches (#1, #2, ...) with index positions and capture group extraction ($1, $2, ...)
  - Match count in toolbar ("N matches" / "No matches")
  - "Copy Matches" copies all full match texts (newline-separated)
  - Error handling: invalid regex patterns show inline error message
  - Safety: infinite loop protection for zero-length matches
  - Native `RegExp` — no external dependencies
- Added "Regex Tester" entry to sidebar under Tools section with `SearchAreaIcon`
- Verified on desktop (1280x720) and mobile (iPhone 14 — 390x844)
- Deployed to production VM

**Files changed:**
- Created: `ui/src/apps/tools/pages/regex-tester-page/regex-tester-page.tsx`, `index.ts`
- Modified: `ui/src/router.tsx` (new route), `ui/src/apps/core/components/app-layout/app-sidebar.tsx` (sidebar entry)
- Docs: `docs/REGEX_TESTER.md` (new), `docs/UI_ARCHITECTURE.md` (added Regex tool), `dist/NOTE.md`

### Session 10: Hash Generator — first generator & converter utility (2026-04-05)

**Task picked:** "Hash Generator" from IDEA.md — the first "generator & converter" utility, starting the third tier after completing all high-frequency and medium-frequency tools.

**What was done:**
- Built Hash Generator page at `/app/tools/hash` with:
  - Auto-compute hashes reactively on input change (no button needed, like JWT decoder's pattern)
  - Four algorithms: SHA-1, SHA-256, SHA-384, SHA-512
  - Uses Web Crypto API (`crypto.subtle.digest`) — no external dependencies
  - Structured result table with algorithm labels and hex output
  - Per-row copy buttons with 2s "Copied" feedback
  - "Copy All" button copies all hashes in `ALGORITHM: hex` format
  - "Clear" button resets input and results
  - Textarea input with monospace font and `text-base md:text-sm` (iOS zoom prevention)
- Added "Hash Generator" entry to sidebar under Tools section with `FingerPrintIcon`
- Verified on desktop (1280x720) and mobile (iPhone 14 — 390x844)
- Deployed to production VM

**Files changed:**
- Created: `ui/src/apps/tools/pages/hash-generator-page/hash-generator-page.tsx`, `index.ts`
- Modified: `ui/src/router.tsx` (new route), `ui/src/apps/core/components/app-layout/app-sidebar.tsx` (sidebar entry)
- Docs: `docs/UI_ARCHITECTURE.md` (added Hash tool), `dist/NOTE.md`

### Session 9: Diff Tool — last medium-frequency data transform utility (2026-04-05)

**Task picked:** "Diff Tool" from IDEA.md — the last "medium frequency" data transform utility, completing the medium-frequency tier.

**What was done:**
- Built Diff Tool page at `/app/tools/diff` with:
  - Two input panels: "Original" and "Modified" (side-by-side on desktop, stacked on mobile)
  - "Compare" button triggers line-by-line diff computation
  - Unified diff view with dual line numbers (old/new), green/red row highlighting, and +/- markers
  - Stats summary: "+N additions -N removals" (or "No differences found")
  - "Copy Diff" button copies unified diff format (+/- prefixed lines)
  - "Clear" button resets both inputs and result
  - Uses `diff` npm package (`diffLines`) for the diff algorithm — first external library added for a tool
- Added "Diff" entry to sidebar under Tools section with `FileDiffIcon`
- Verified on desktop (1280x720) and mobile (iPhone 14 — 390x844)
- Deployed to production VM

**Files changed:**
- Created: `ui/src/apps/tools/pages/diff-page/diff-page.tsx`, `index.ts`
- Modified: `ui/src/router.tsx` (new route), `ui/src/apps/core/components/app-layout/app-sidebar.tsx` (sidebar entry)
- Added dependency: `diff@8.0.4`, `@types/diff@8.0.0`
- Docs: `docs/UI_ARCHITECTURE.md` (added Diff tool), `dist/NOTE.md`

### Session 8: UUID/ULID Generator — second medium-frequency data transform utility (2026-04-05)

**Task picked:** "UUID / ULID Generator" from IDEA.md — the second "medium frequency" data transform utility, continuing the tier after JWT Decoder.

**What was done:**
- Built UUID/ULID Generator page at `/app/tools/uuid` with:
  - Three generator types: UUID v4 (Web Crypto `randomUUID()`), UUID v7 (48-bit timestamp + random, version/variant bits), ULID (Crockford base32, 48-bit timestamp + 80-bit random)
  - Count selector (1 / 5 / 10) — toggle between single and bulk generation
  - Generated results displayed in a structured list with per-row copy buttons
  - Copy All button to copy the entire batch (newline-separated)
  - Clear button to reset
  - No input needed — this is a "generator" pattern, distinct from the "transformer" pattern of the other tools
- Added "UUID / ULID" entry to sidebar under Tools section with `DiceIcon`
- Verified on desktop (1280x720) and mobile (iPhone 14 — 390x844)
- Deployed to production VM

**Files changed:**
- Created: `ui/src/apps/tools/pages/uuid-generator-page/uuid-generator-page.tsx`, `index.ts`
- Modified: `ui/src/router.tsx` (new route), `ui/src/apps/core/components/app-layout/app-sidebar.tsx` (sidebar entry)
- Docs: `docs/UI_ARCHITECTURE.md` (added UUID tool), `dist/NOTE.md`

### Session 7: JWT Decoder — first medium-frequency data transform utility (2026-04-05)

**Task picked:** "JWT Decoder" from IDEA.md — the first "medium frequency" data transform utility, starting the second tier after completing all three high-frequency tools.

**What was done:**
- Built JWT Decoder page at `/app/tools/jwt` with:
  - Auto-decode on paste/type — no "Decode" button needed, results appear reactively
  - Expiry status banner: red "Token is expired" or green "Token is valid" with expiry timestamp, derived from `exp` claim
  - Header section: pretty-printed JSON in a `<pre>` block with Copy button
  - Payload section: structured claim rows (like Epoch's result table) with per-claim copy buttons. Time claims (`exp`, `iat`, `nbf`, `auth_time`) annotated with human-readable dates + ISO 8601
  - Signature section: raw base64url string with Copy button
  - Error handling for malformed tokens (wrong number of parts, invalid base64url, invalid JSON)
  - Uses `Textarea` for input (JWTs are long strings that need to wrap)
- Added "JWT Decoder" entry to sidebar under Tools section with `Key01Icon`
- Verified on desktop (1280x720) and mobile (iPhone 14 — 390x844)
- Deployed to production VM

**Files changed:**
- Created: `ui/src/apps/tools/pages/jwt-decoder-page/jwt-decoder-page.tsx`, `index.ts`
- Modified: `ui/src/router.tsx` (new route), `ui/src/apps/core/components/app-layout/app-sidebar.tsx` (sidebar entry)
- Docs: `docs/UI_ARCHITECTURE.md` (added JWT tool), `dist/NOTE.md`

### Session 6: Epoch Converter — third data transform utility (2026-04-05)

**Task picked:** "Epoch / Timestamp Converter" from IDEA.md — the last "high frequency" data transform utility, completing the daily-use trio.

**What was done:**
- Built Epoch Converter page at `/app/tools/epoch` with:
  - Live-updating "Current Epoch" card with copy button (updates every second, `tabular-nums` for stable layout)
  - "Now" button fills current Unix timestamp into the input
  - Auto-detect input type: pure digits treated as Unix timestamp (auto-detects seconds vs milliseconds at the 10-digit boundary), anything else parsed as a date string
  - Structured result table with 6 rows: Unix (seconds), Unix (milliseconds), Local, UTC, ISO 8601, Relative
  - Per-row copy button with 2s "Copied" feedback
  - Error message for unparseable input
  - Uses `Input` component (not Textarea) since timestamps are single-line. Input already has `text-base md:text-sm` for iOS zoom prevention.
- Added "Epoch Converter" entry to sidebar under Tools section with `Clock01Icon`
- Verified on desktop (1280x720) and mobile (iPhone 14 — 390x844)
- Deployed to production VM

**Files changed:**
- Created: `ui/src/apps/tools/pages/epoch-page/epoch-page.tsx`, `index.ts`
- Modified: `ui/src/router.tsx` (new route), `ui/src/apps/core/components/app-layout/app-sidebar.tsx` (sidebar entry)
- Docs: `docs/UI_ARCHITECTURE.md` (added epoch tool), `dist/NOTE.md`

### Session 5: Base64 Encode/Decode — second data transform utility (2026-04-05)

**Task picked:** "Base64 Encode / Decode" from IDEA.md (high-frequency data transform utility)

**What was done:**
- Built Base64 Encode/Decode page at `/app/tools/base64` with:
  - Encode (text to Base64, UTF-8 aware via TextEncoder)
  - Decode (Base64 to text, with error handling for invalid strings)
  - Copy Result (with 2s "Copied" feedback)
  - Clear (resets both input and output)
  - Two-panel layout: Input textarea + read-only Result textarea (appears after encode/decode)
  - Error message for invalid Base64 input
  - Monospace font with `text-base md:text-sm` (iOS zoom prevention)
- Added "Base64" entry to sidebar under Tools section
- Verified on desktop (1280x720) and mobile (iPhone 14 — 390x844)
- Deployed to production VM

**Files changed:**
- Created: `ui/src/apps/tools/pages/base64-page/base64-page.tsx`, `index.ts`
- Modified: `ui/src/router.tsx` (new route), `ui/src/apps/core/components/app-layout/app-sidebar.tsx` (sidebar entry)
- Docs: `docs/UI_ARCHITECTURE.md` (added base64 tool), `dist/NOTE.md`

### Session 4: JSON Formatter — first data transform utility (2026-04-05)

**Task picked:** "JSON Formatter / Validator" from IDEA.md (high-frequency data transform utility)

**What was done:**
- Created `ui/src/apps/tools/` module — the home for all stateless data transform utilities
- Built JSON Formatter page at `/app/tools/json` with:
  - Format (pretty-print with 2-space indentation)
  - Minify (single-line compact JSON)
  - Copy to clipboard (with 2s "Copied" feedback)
  - Clear (resets to empty state)
  - Real-time validation indicator (green "Valid JSON" / red error with position)
  - Monospace textarea with `text-base md:text-sm` (iOS zoom prevention)
- Added "Tools" section to sidebar with `SidebarGroupLabel` — separates tools from apps
- Added breadcrumb: irv.sh > Tools > JSON Formatter
- Verified on desktop (1280x720) and mobile (iPhone 14 — 390x844)
- Deployed to production VM

**Files changed:**
- Created: `ui/src/apps/tools/pages/json-formatter-page/json-formatter-page.tsx`, `index.ts`
- Modified: `ui/src/router.tsx` (new route), `ui/src/apps/core/components/app-layout/app-sidebar.tsx` (Tools group)
- Docs: `docs/UI_ARCHITECTURE.md` (added tools module), `dist/NOTE.md`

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
