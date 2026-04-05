# UI Architecture

## Module Structure

The UI follows a modular architecture where each feature is self-packaged under `ui/src/apps/`. Top-level directories are reserved for 3rd-party infrastructure.

```
ui/src/
├── components/
│   ├── ui/              # shadcn/Radix components (3rd party, do not modify)
│   └── theme-provider   # Theme context wrapper (3rd party pattern)
├── hooks/
│   └── use-mobile.ts    # shadcn companion hook
├── lib/
│   └── utils.ts         # cn() utility for shadcn
├── styles/
│   └── globals.css      # Tailwind + theme tokens
├── apps/
│   ├── core/            # Shared app infrastructure
│   ├── user/            # Authentication & user management
│   ├── ai/              # AI-powered tools
│   ├── pastes/          # Pastes feature
│   ├── urls/            # URL shortener feature
│   ├── feeds/           # Curated link blog
│   └── tools/           # Data transform utilities
├── main.tsx             # App entry point
└── router.tsx           # Route definitions
```

## Top Level (3rd Party Only)

- `components/ui/` — shadcn components. Generated, not hand-written.
- `components/theme-provider.tsx` — Dark/light theme context.
- `lib/utils.ts` — The `cn()` function used by all shadcn components.
- `hooks/use-mobile.ts` — Responsive breakpoint hook used by shadcn sidebar.

These exist at the top level because they are part of the shadcn/Radix infrastructure, not application logic.

## Module Convention

Each module under `apps/` is self-packaged:

```
apps/{module}/
├── components/    # Module-specific React components
├── lib/
│   ├── api.ts     # API client functions for this module
│   ├── types.ts   # TypeScript interfaces for this module
│   └── ...        # Other module utilities (e.g., crypto.ts for pastes)
└── pages/         # Route-level page components
    └── {page-name}/
        ├── index.ts           # Default export barrel
        └── {page-name}.tsx    # Page component
```

## Module Descriptions

### `apps/core`

Shared infrastructure used across all modules. Not a feature — just the common foundation.

- **components/app-layout/** — Sidebar, header, breadcrumbs. The shell of every authenticated page.
- **components/command-palette/** — The signature interaction pattern. Search across all apps and tools with keyboard navigation. Two mount points: inline on the welcome page (hero element) and as a `Cmd+K` / `Ctrl+K` dialog overlay on every page.
- **components/app-layout/app-sidebar-footer-credits.tsx** — Credit balance display (lightning bolt icon + count). Visible only when authenticated.
- **components/app-layout/app-sidebar-footer-free-tries.tsx** — Anonymous AI allowance display (sparkles icon + "X/5 free AI tries"). Visible only when unauthenticated.
- **components/container.tsx** — Max-width content wrapper.
- **components/page-metadata-provider.tsx** — Document title and breadcrumb state.
- **lib/types.ts** — Shared types like `PaginationMeta`.
- **pages/welcome-page/** — The landing page at `/`. Features the command palette as the hero element and a quick access grid of all apps and tools.

### `apps/user`

Authentication and user identity.

- **components/auth-provider.tsx** — Auth context with Firebase magic link + Google OAuth. Exports `useAuth()`.
- **components/auth-guard.tsx** — Route guard that prompts login for protected pages.
- **lib/firebase.ts** — Firebase app initialization.
- **lib/api.ts** — `fetchAuth`, `postLogin`, `postLogout`.
- **lib/types.ts** — `ApiUser`.
- **pages/profile-edit-page/** — User profile at `/profile`.

### `apps/pastes`

Text/code sharing with client-side encryption.

- **lib/api.ts** — `createPaste`, `fetchPastes`, `fetchPaste`.
- **lib/types.ts** — `ApiPaste`, `ApiPasteListItem`.
- **lib/crypto.ts** — AES-GCM encryption/decryption with PBKDF2 key derivation.
- **pages/pastes-page/** — Create + list pastes at `/app/pastes`.
- **pages/paste-page/** — View a single paste at `/app/pastes/:id`.

### `apps/urls`

URL shortener.

- **lib/api.ts** — `createUrl`, `fetchUrls`, `resolveSlug`.
- **lib/types.ts** — `ApiUrl`.
- **components/url-result-card.tsx** — Short URL display with copy button.
- **pages/urls-page/** — Shorten + list URLs at `/app/urls`.
- **pages/url-page/** — Redirect page at `/r/:slug`.

### `apps/feeds`

Curated link blog with TLDRs.

- **lib/api.ts** — `fetchFeeds`, `createFeed`, `deleteFeed`, `fetchOgMetadata`.
- **lib/types.ts** — `ApiFeedItem`, `ApiOgMetadata`.
- **pages/feeds-page/** — Card grid of curated links at `/app/feeds`. Whitelisted authors see an inline creation form with OG metadata auto-fetch.

### `apps/ai`

AI-powered tools. Built-in presets available to both authenticated users (1 credit per use) and anonymous users (5 free tries per session). User-defined commands require authentication.

- **lib/api.ts** — Shared `streamSSE()` helper + exported `streamAskAI`, `streamImproveWriting`, `streamGrammarCheck`, `streamTranslation`, `streamSynonymAcronym` — streaming fetch clients for SSE responses. Also includes AI Commands CRUD functions (`fetchAiCommands`, `fetchAiCommand`, `createAiCommand`, `updateAiCommand`, `deleteAiCommand`), `streamAiCommand()`, and `fetchAnonymousUsage()`.
- **lib/types.ts** — `ApiAiCommand` interface for user-defined commands.
- **lib/use-anonymous-usage.ts** — `useAnonymousUsage()` hook. Fetches anonymous session usage via `GET /api/anonymous-usage` only when user is not authenticated. Returns `{ remaining, total, isLoading }`.
- **pages/quick-ask-page/** — "Quick Ask AI" at `/app/ai/ask`. Textarea input, streaming Markdown response via OpenRouter, 1 credit per question. Supports Cmd+Enter to send, Stop to abort, Copy, Clear.
- **pages/improve-writing-page/** — "AI Improve Writing" at `/app/ai/improve-writing`. Paste text, get a polished version via streaming. Same interaction pattern as Quick Ask but with a specialized system prompt and plain text output (whitespace-preserved, no Markdown).
- **pages/grammar-check-page/** — "AI Grammar Check" at `/app/ai/grammar-check`. Paste text, get grammar/spelling/punctuation errors fixed without restyling. Plain text output.
- **pages/translation-page/** — "AI Translation" at `/app/ai/translate`. Select target language from 20 options, paste text, get a natural translation. The only AI tool with an additional input control (language selector).
- **pages/synonym-acronym-page/** — "AI Synonym / Acronym" at `/app/ai/synonym-acronym`. Enter a word, phrase, or acronym — get synonyms, antonyms, related words, or acronym expansions. Markdown-rendered output (structured lists). Completes the 5/5 built-in AI presets.
- **pages/ai-commands-page/** — "My AI Commands" at `/app/ai/commands`. List page for user-defined commands. Shows command cards with emoji, name, date, truncated prompt. Inline creation form with icon, name, and system prompt fields. Cards link to command run pages. Empty state for new users, sign-in prompt for unauthenticated.
- **pages/ai-command-page/** — Command run page at `/app/ai/commands/:id`. Loads a specific user-defined command and provides the same streaming UI as built-in presets. Features: edit (inline form for name/icon/prompt), delete, text input, "Run - 1 credit" button, Markdown streaming response, Stop/Copy/Clear.

AI tools are grouped under an "AI" section in the sidebar and command palette, between Apps and Tools. Each tool follows the same backend pattern: controller with `@Res()` for SSE streaming, deducts credits via `CreditService.consume()` for authenticated users or session allowance via `AnonymousUsageService.consume()` for anonymous users, and streams OpenRouter chunks. User-defined commands extend this pattern by storing the system prompt in the database instead of hardcoding it.

### `apps/tools`

Stateless data transform utilities. No API calls, no database — everything runs client-side.

- **pages/json-formatter-page/** — JSON format, minify, and validate at `/app/tools/json`.
- **pages/base64-page/** — Base64 encode/decode with UTF-8 support at `/app/tools/base64`.
- **pages/epoch-page/** — Unix timestamp / date string converter at `/app/tools/epoch`. Live clock, auto-detect input type (timestamp vs date string), per-row copy buttons.
- **pages/jwt-decoder-page/** — JWT decoder at `/app/tools/jwt`. Auto-decodes on paste, shows header (pretty-printed JSON), payload (structured claim rows with per-claim copy, time claims annotated with human-readable dates), signature, and expiry status banner (green/red).
- **pages/uuid-generator-page/** — UUID/ULID generator at `/app/tools/uuid`. Generates UUID v4 (Web Crypto), UUID v7 (time-based), and ULID (Crockford base32). Count selector (1/5/10), per-row copy, Copy All. All client-side.
- **pages/diff-page/** — Text diff tool at `/app/tools/diff`. Two-input panels (Original/Modified), unified diff view with line numbers, green/red highlighting for additions/removals, stats summary, Copy Diff. Uses the `diff` npm package (`diffLines`).
- **pages/hash-generator-page/** — Hash generator at `/app/tools/hash`. Auto-computes SHA-1, SHA-256, SHA-384, and SHA-512 hashes reactively on input change. Uses Web Crypto API (`crypto.subtle.digest`), no external dependencies. Structured result table with per-row copy, Copy All.
- **pages/regex-tester-page/** — Regex tester at `/app/tools/regex`. Live pattern matching with highlighted preview, capture group extraction, and flag toggles (g/i/m/s). Native `RegExp`, no external dependencies.
- **pages/qr-code-page/** — QR code generator at `/app/tools/qr`. Reactive rendering on input change, size selector (S/M/L = 128/256/512px), Download PNG and Copy Image. Uses `qrcode.react` (`QRCodeCanvas`).
- **pages/cron-page/** — Cron expression builder at `/app/tools/cron`. Visual 5-field editor (minute/hour/DOM/month/DOW) with preset shortcuts, human-readable schedule description, and next 5 execution time preview. Bidirectional sync between expression input and field editors. No external dependencies.
- **pages/color-converter-page/** — Color converter at `/app/tools/color`. Bidirectional multi-field sync: edit any format (HEX, RGB, HSL, OKLCH) and all others update live. Color swatch preview with native picker. All conversions client-side via OKLab matrices, no external dependencies.
- **pages/markdown-preview-page/** — Markdown preview at `/app/tools/markdown`. Live two-panel editor: markdown input (left) and rendered preview (right) with GFM support (tables, task lists, strikethrough). Copy Markdown, Copy HTML (via DOM ref), Clear. Uses `react-markdown` + `remark-gfm` + `@tailwindcss/typography`.
- **pages/lorem-ipsum-page/** — Lorem Ipsum generator at `/app/tools/lorem`. Mode selector (Paragraphs/Sentences/Words) with appropriate count presets. "Start with Lorem ipsum..." toggle. Generate, Copy, Clear. ~190-word Latin vocabulary pool. No external dependencies.
- **pages/image-compressor-page/** — Image compressor/converter at `/app/tools/image`. Drag-and-drop or file picker input, format selector (PNG/JPEG/WebP), quality presets (Low/Medium/High/Max), side-by-side before/after preview with checkerboard background, file size comparison with savings percentage, Download and Copy Image. All client-side via Canvas API, no external dependencies.
- **pages/svg-previewer-page/** — SVG previewer/optimizer at `/app/tools/svg`. Two-panel layout: SVG markup input (left) and live rendered preview (right) with checkerboard background. Basic optimization (strip comments, metadata, whitespace). Stats bar with original/optimized size and savings. Copy SVG, Copy Optimized, Download, Clear. Security: sanitizes SVG (strips scripts, event handlers, javascript: URLs) before rendering. No external dependencies.
- **pages/placeholder-image-page/** — Placeholder image generator at `/app/tools/placeholder`. Solid color or linear gradient mode, 6 size presets (100x100 to 1920x1080) plus custom dimensions up to 4096px, dual color pickers, gradient direction (horizontal/vertical/diagonal), optional text label with auto-contrast detection (sRGB luminance). Live canvas preview, Download PNG, Copy Image. All client-side via Canvas API, no external dependencies.

Tools are grouped under a "Tools" section in the sidebar. All planned tools are now implemented. New tools follow the same pattern: a page component under `pages/` with no `lib/` needed.

## Adding a New Module

1. Create `apps/{name}/` with `components/`, `lib/`, `pages/` directories.
2. Define types in `lib/types.ts`, API functions in `lib/api.ts`.
3. Add page components in `pages/{page-name}/`.
4. Register routes in `router.tsx`.
5. Add sidebar link in `apps/core/components/app-layout/app-sidebar.tsx`.
6. Add the item to the `ITEMS` array in `apps/core/components/command-palette/command-palette.tsx` and to the `QUICK_ACCESS` array in `apps/core/pages/welcome-page/welcome-page.tsx`.

## Import Conventions

- `@/components/ui/*` — shadcn components (top-level 3rd party)
- `@/apps/core/*` — shared app infrastructure
- `@/apps/user/*` — auth/user module
- `@/apps/{module}/*` — feature modules
- `@/lib/utils` — `cn()` utility (shadcn companion)
- `@/hooks/*` — shadcn companion hooks
